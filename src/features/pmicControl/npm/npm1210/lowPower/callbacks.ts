/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    noop,
    onOffRegex,
    parseColonBasedAnswer,
    parseOnOff,
    toRegex,
} from '../../pmicHelpers';
import { type LowPowerConfig, type ModuleParams } from '../../types';
import {
    shipVBusFiltDisable,
    shipVBusFiltKeys,
    shipVBusFiltTimeKeys,
    shpHldSliderDisable,
    shpHldSliderKeys,
    shpHldSlideSwitchDelayDisable,
    shpHldSlideSwitchDelayKeys,
    shpHldSlideSwitchPollTimeDisable,
    shpHldSlideSwitchPollTimeKeys,
    shpHldTypeKeys,
    timeToActiveKeys,
    vBusStandbyCtrlKeys,
    vBusStandbySelKeys,
} from './types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
) => {
    if (shellParser === undefined) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl (ship_mode set on|vbat state set hibernate)',
            ),
            () => {
                eventEmitter.emit('onReboot', true);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx low_power_ctrl vbus status get'),
            res => {
                const update: Partial<LowPowerConfig> = {};
                const commaSeparated = parseColonBasedAnswer(res)
                    ?.toLowerCase()
                    .split(',');
                commaSeparated?.forEach(value => {
                    switch (value) {
                        case 'hibernate_waiting':
                            update.vbusHibernateWaitingForChargeComplete = true;
                            break;
                        case 'no_request':
                            update.vbusHibernateWaitingForChargeComplete = false;
                            update.vbusStandbyWaitingForChargeComplete = false;
                            break;
                        case 'standby_waiting':
                            update.vbusStandbyWaitingForChargeComplete = true;
                            break;
                    }
                });
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    update,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld hibernate_wakeup',
                true,
                undefined,
                onOffRegex,
            ),
            res => {
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        hibernateWakeupByButton: parseOnOff(res),
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus shipfilt',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shipVBusFiltKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shipVBusFilt: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus shipfiltset',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shipVBusFiltTimeKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shipVBusFiltTime: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld delaysel',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shpHldSlideSwitchDelayKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shpHldSlideSwitchDelay: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld polltime',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shpHldSlideSwitchPollTimeKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shpHldSlideSwitchPollTime: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld slider',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shpHldSliderKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shpHldSlider: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld type',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = shpHldTypeKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        shipVBusFiltDisabled: shipVBusFiltDisable(value),
                        shpHldSlideSwitchDelayDisabled:
                            shpHldSlideSwitchDelayDisable(value),
                        shpHldSlideSwitchPollTimeDisabled:
                            shpHldSlideSwitchPollTimeDisable(value),
                        shpHldSliderDisabled: shpHldSliderDisable(value),
                        shpHldType: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg suspendpin pull',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const value = parseColonBasedAnswer(msg)?.toLowerCase();
                const update: Partial<LowPowerConfig> = {};
                switch (value) {
                    case 'nopull':
                        update.suspendPinPullDown = false;
                        break;
                    case 'pulldown':
                        update.suspendPinPullDown = true;
                        break;
                    default:
                        return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    update,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl shphld debounce',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = timeToActiveKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        timeToActive: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus hibernate_wait',
                true,
                undefined,
                onOffRegex,
            ),
            res => {
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        vbusHibernateWait: parseOnOff(res),
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus standbyctrl',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusStandbyCtrlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        vbusStandbyCtrl: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus standbysel',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusStandbySelKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        vbusStandbySel: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx low_power_ctrl vbus standby_wait',
                true,
                undefined,
                onOffRegex,
            ),
            res => {
                eventEmitter.emitPartialEvent<LowPowerConfig>(
                    'onLowPowerUpdate',
                    {
                        vbusStandbyWait: parseOnOff(res),
                    },
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
