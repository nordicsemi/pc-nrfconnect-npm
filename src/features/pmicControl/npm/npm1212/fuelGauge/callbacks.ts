/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    noop,
    onOffRegex,
    parseBatteryModel,
    parseColonBasedAnswer,
    parseLogData,
    parseOnOff,
    parseToFloat,
    parseToNumber,
    toRegex,
} from '../../pmicHelpers';
import {
    type BatteryHealthProfileLoadUpdate,
    type FuelGauge,
    type ModuleParams,
    type ProfileDownload,
} from '../../types';
import type FuelGaugeModule from '.';
import { type FuelGaugeGet } from './getters';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
    get: FuelGaugeGet,
    fuelGaugeModule: FuelGaugeModule,
) => {
    if (!shellParser) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge', true, undefined, '(1|0)'),
            msg => {
                const value = parseToNumber(msg);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                    enabled: value === 1,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model download begin'),
            () => shellParser?.setShellEchos(false),
            () => shellParser?.setShellEchos(true),
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model', true, undefined, '"[^"]*"'),
            (msg, cmd) => {
                const res = parseColonBasedAnswer(msg);
                if (res === undefined) {
                    return;
                }
                eventEmitter.emit(
                    'onActiveBatteryModelUpdate',
                    parseBatteryModel(res),
                );

                if (cmd.includes('fuel_gauge model set')) {
                    get.ratedMinBatteryCapacity();
                }
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model store'),
            () => {
                get.storedBatteryModel();
                get.activeBatteryModel();
                get.ratedMinBatteryCapacity();
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model list'),
            res => {
                const models = res.split('Battery models stored in database:');
                if (models.length < 2) {
                    eventEmitter.emit('onStoredBatteryModelUpdate', []);
                    return;
                }
                const stringModels = models[1].trim().split('\n');
                const list = stringModels.map(parseBatteryModel);
                eventEmitter.emit(
                    'onStoredBatteryModelUpdate',
                    list.filter(item => item != null),
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.onShellLoggingEvent(logEvent => {
            parseLogData(logEvent, loggingEvent => {
                if (loggingEvent.module !== 'module_fg') {
                    return;
                }

                switch (loggingEvent.message) {
                    case 'Battery model timeout':
                        shellParser?.setShellEchos(true);

                        fuelGaugeModule.profileDownloadAborting = true;
                        if (fuelGaugeModule.profileDownloadInProgress) {
                            fuelGaugeModule.profileDownloadInProgress = false;
                            const payload: ProfileDownload = {
                                state: 'aborted',
                                alertMessage: loggingEvent.message,
                            };

                            eventEmitter.emit(
                                'onProfileDownloadUpdate',
                                payload,
                            );
                        }
                        break;

                    case 'Fuel gauge state loaded from NVM':
                        break;

                    case 'JSON data download timeout':
                        shellParser?.setShellEchos(true);

                        fuelGaugeModule.batteryHealthProfileLoadAborting = true;
                        if (
                            fuelGaugeModule.batteryHealthProfileLoadInProgress
                        ) {
                            fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                            const payload: BatteryHealthProfileLoadUpdate = {
                                state: 'aborted',
                                alertMessage: loggingEvent.message,
                            };

                            eventEmitter.emit(
                                'onLoadBatteryHealthProfileUpdate',
                                payload,
                            );
                        }
                        break;

                    case 'No stored fuel gauge state found':
                        break;
                }
            });
        }),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model download apply'),
            msg => {
                if (fuelGaugeModule.profileDownloadInProgress) {
                    fuelGaugeModule.profileDownloadInProgress = false;
                    const profileDownload: ProfileDownload = {
                        state: 'applied',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onProfileDownloadUpdate',
                        profileDownload,
                    );
                }
                shellParser?.setShellEchos(true);
            },
            msg => {
                if (fuelGaugeModule.profileDownloadInProgress) {
                    fuelGaugeModule.profileDownloadInProgress = false;
                    const profileDownload: ProfileDownload = {
                        state: 'failed',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onProfileDownloadUpdate',
                        profileDownload,
                    );
                }
                shellParser?.setShellEchos(true);
            },
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge model download abort'),
            msg => {
                if (fuelGaugeModule.profileDownloadInProgress) {
                    fuelGaugeModule.profileDownloadInProgress = false;
                    const profileDownload: ProfileDownload = {
                        state: 'aborted',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onProfileDownloadUpdate',
                        profileDownload,
                    );
                }

                shellParser?.setShellEchos(true);
            },
            msg => {
                if (fuelGaugeModule.profileDownloadInProgress) {
                    fuelGaugeModule.profileDownloadInProgress = false;
                    const profileDownload: ProfileDownload = {
                        state: 'failed',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onProfileDownloadUpdate',
                        profileDownload,
                    );
                }

                shellParser?.setShellEchos(true);
            },
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge state download abort'),
            msg => {
                if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                    fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                    const profileDownload: BatteryHealthProfileLoadUpdate = {
                        state: 'aborted',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onLoadBatteryHealthProfileUpdate',
                        profileDownload,
                    );
                }

                shellParser?.setShellEchos(true);
            },
            msg => {
                if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                    fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                    const profileDownload: BatteryHealthProfileLoadUpdate = {
                        state: 'failed',
                        alertMessage: parseColonBasedAnswer(msg) ?? '',
                    };
                    eventEmitter.emit(
                        'onLoadBatteryHealthProfileUpdate',
                        profileDownload,
                    );
                }

                shellParser?.setShellEchos(true);
            },
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge state download apply'),
            msg => {
                if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                    fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                    const latestResult = parseColonBasedAnswer(
                        msg.split('\n').at(-1) ?? msg,
                    );
                    const profileDownload: BatteryHealthProfileLoadUpdate = {
                        state: 'applied',
                        alertMessage: latestResult,
                    };
                    eventEmitter.emit(
                        'onLoadBatteryHealthProfileUpdate',
                        profileDownload,
                    );
                }
                shellParser?.setShellEchos(true);
            },
            msg => {
                if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                    fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                    const latestResult = parseColonBasedAnswer(
                        msg.split('\n').at(-1) ?? msg,
                    );
                    const profileDownload: BatteryHealthProfileLoadUpdate = {
                        state: 'failed',
                        alertMessage: latestResult,
                    };
                    eventEmitter.emit(
                        'onLoadBatteryHealthProfileUpdate',
                        profileDownload,
                    );
                }
                shellParser?.setShellEchos(true);
            },
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge state download begin'),
            () => shellParser?.setShellEchos(false),
            () => shellParser?.setShellEchos(true),
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge health enable', true, undefined, onOffRegex),
            res =>
                eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                    batteryHealthEnabled: parseOnOff(res),
                }),
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'fuel_gauge health replacement_detection',
                true,
                undefined,
                onOffRegex,
            ),
            res =>
                eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                    batteryReplacementDetection: parseOnOff(res),
                }),
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'fuel_gauge health quick_convergence',
                true,
                undefined,
                onOffRegex,
            ),
            res =>
                eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                    quickConvergenceMode: parseOnOff(res),
                }),
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('fuel_gauge health rated_min_capacity', true),
            msg => {
                const value = parseToFloat(msg);
                if (Number.isNaN(value)) {
                    return;
                }
                eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                    ratedMinBatteryCapacity: Number.parseFloat(
                        value.toFixed(1),
                    ),
                });
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
