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
    parseToFloat,
    toRegex,
} from '../../pmicHelpers';
import { type ModuleParams, type TimerConfig } from '../../types';
import { modeKeys } from './types';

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
            toRegex('npm12xx timer state', true, undefined, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<TimerConfig>(
                    'onTimerConfigUpdate',
                    {
                        enabled: parseOnOff(res),
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx timer mode', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = modeKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<TimerConfig>(
                    'onTimerConfigUpdate',
                    {
                        mode: value,
                    },
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx timer period', true),
            res => {
                eventEmitter.emitPartialEvent<TimerConfig>(
                    'onTimerConfigUpdate',
                    {
                        period: parseToFloat(res) * 1000,
                    },
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
