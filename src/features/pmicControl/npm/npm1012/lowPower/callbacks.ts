/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type ShellParser } from '@nordicsemiconductor/pc-nrfconnect-shared';

import {
    noop,
    type NpmEventEmitter,
    onOffRegex,
    parseColonBasedAnswer,
    parseOnOff,
    toRegex,
} from '../../pmicHelpers';
import { type LowPowerConfig } from '../../types';
import { timeToActiveKeys } from './types';

export default (
    shellParser: ShellParser | undefined,
    eventEmitter: NpmEventEmitter,
) => {
    if (shellParser === undefined) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm1012 low_power_ctrl shphld hibernate_wakeup',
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
                'npm1012 low_power_ctrl shphld debounce',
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
                'npm1012 low_power_ctrl (ship_mode set on|vbat state set hibernate)',
            ),
            () => {
                eventEmitter.emit('onReboot', true);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm1012 low_power_ctrl vbus hibernate_wait',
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
                'npm1012 low_power_ctrl vbus standby_wait',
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

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 low_power_ctrl vbus status get'),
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

    return cleanupCallbacks;
};
