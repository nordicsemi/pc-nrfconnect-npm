/*
 * Copyright (c) 2015 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type ShellParser } from '@nordicsemiconductor/pc-nrfconnect-shared';

import {
    noop,
    type NpmEventEmitter,
    onOffRegex,
    parseBatteryModel,
    parseColonBasedAnswer,
    parseLogData,
    parseOnOff,
    parseToBoolean,
    parseToFloat,
    toRegex,
} from '../../pmicHelpers';
import {
    type BatteryHealthProfileLoadUpdate,
    type FuelGauge,
    type ProfileDownload,
} from '../../types';
import type FuelGaugeModule from '.';
import { type FuelGaugeGet } from './getters';

export default (
    shellParser: ShellParser | undefined,
    eventEmitter: NpmEventEmitter,
    get: FuelGaugeGet,
    fuelGaugeModule: FuelGaugeModule,
) => {
    const cleanupCallbacks = [];

    if (shellParser) {
        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('fuel_gauge', true, undefined, '(1|0)'),

                res => {
                    eventEmitter.emit('onFuelGauge', {
                        enabled: parseToBoolean(res),
                    } satisfies Partial<FuelGauge>);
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

                    // TODO: Remove timeout after FW fix
                    setTimeout(() => {
                        if (cmd.includes('fuel_gauge model get')) {
                            get.batteryHealthEnabled();
                            get.batteryReplacementDetection();
                            get.quickConvergenceMode();
                        }
                        get.ratedMinBatteryCapacity();
                    }, 2000);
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
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('fuel_gauge model list'),
                res => {
                    const models = res.split(
                        'Battery models stored in database:',
                    );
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
                    if (loggingEvent.module === 'module_fg') {
                        if (loggingEvent.message === 'Battery model timeout') {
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
                        }
                    }
                });
            }),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('fuel_gauge model download apply'),
                res => {
                    if (fuelGaugeModule.profileDownloadInProgress) {
                        fuelGaugeModule.profileDownloadInProgress = false;
                        const profileDownload: ProfileDownload = {
                            state: 'applied',
                            alertMessage: parseColonBasedAnswer(res),
                        };
                        eventEmitter.emit(
                            'onProfileDownloadUpdate',
                            profileDownload,
                        );
                    }
                    shellParser?.setShellEchos(true);
                },
                res => {
                    if (fuelGaugeModule.profileDownloadInProgress) {
                        fuelGaugeModule.profileDownloadInProgress = false;
                        const profileDownload: ProfileDownload = {
                            state: 'failed',
                            alertMessage: parseColonBasedAnswer(res),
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
                res => {
                    if (fuelGaugeModule.profileDownloadInProgress) {
                        fuelGaugeModule.profileDownloadInProgress = false;
                        const profileDownload: ProfileDownload = {
                            state: 'aborted',
                            alertMessage: parseColonBasedAnswer(res),
                        };
                        eventEmitter.emit(
                            'onProfileDownloadUpdate',
                            profileDownload,
                        );
                    }

                    shellParser?.setShellEchos(true);
                },
                res => {
                    if (fuelGaugeModule.profileDownloadInProgress) {
                        fuelGaugeModule.profileDownloadInProgress = false;
                        const profileDownload: ProfileDownload = {
                            state: 'failed',
                            alertMessage: parseColonBasedAnswer(res),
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
                res => {
                    if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                        fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                        const profileDownload: BatteryHealthProfileLoadUpdate =
                            {
                                state: 'aborted',
                                alertMessage: parseColonBasedAnswer(res),
                            };
                        eventEmitter.emit(
                            'onLoadBatteryHealthProfileUpdate',
                            profileDownload,
                        );
                    }

                    shellParser?.setShellEchos(true);
                },
                res => {
                    if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                        fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                        const profileDownload: BatteryHealthProfileLoadUpdate =
                            {
                                state: 'failed',
                                alertMessage: parseColonBasedAnswer(res),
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
                res => {
                    if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                        fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                        const latestResult = res.split('\n').at(-1) ?? res;
                        const profileDownload: BatteryHealthProfileLoadUpdate =
                            {
                                state: 'applied',
                                alertMessage:
                                    parseColonBasedAnswer(latestResult),
                            };
                        eventEmitter.emit(
                            'onLoadBatteryHealthProfileUpdate',
                            profileDownload,
                        );
                    }
                    shellParser?.setShellEchos(true);
                },
                res => {
                    if (fuelGaugeModule.batteryHealthProfileLoadInProgress) {
                        fuelGaugeModule.batteryHealthProfileLoadInProgress = false;
                        const latestResult = res.split('\n').at(-1) ?? res;
                        const profileDownload: BatteryHealthProfileLoadUpdate =
                            {
                                state: 'failed',
                                alertMessage:
                                    parseColonBasedAnswer(latestResult),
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
                toRegex(
                    'fuel_gauge health enable',
                    true,
                    undefined,
                    onOffRegex,
                ),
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
                res =>
                    eventEmitter.emitPartialEvent<FuelGauge>('onFuelGauge', {
                        ratedMinBatteryCapacity: Number.parseFloat(
                            parseToFloat(res).toFixed(1),
                        ),
                    }),
                noop,
            ),
        );
    }

    return cleanupCallbacks;
};
