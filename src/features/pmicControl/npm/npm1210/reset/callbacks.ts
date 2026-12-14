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
import { type ModuleParams, type ResetConfig } from '../../types';
import {
    longPressResetDebounceKeys,
    longPressResetDebounceSelDisabled,
    longPressResetPinSelKeys,
    powerDownWaitKeys,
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
                'npm12xx reset_ctrl long_press_reset debounce',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = longPressResetDebounceKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<ResetConfig>('onResetUpdate', {
                    longPressResetDebounce: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx reset_ctrl long_press_reset enable',
                true,
                undefined,
                onOffRegex,
            ),
            res => {
                eventEmitter.emitPartialEvent<ResetConfig>('onResetUpdate', {
                    longPressResetEnable: parseOnOff(res),
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx reset_ctrl long_press_reset pinsel',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = longPressResetPinSelKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<ResetConfig>('onResetUpdate', {
                    longPressResetDebounceSelDisabled:
                        longPressResetDebounceSelDisabled(value),
                    longPressResetPinSel: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx reset_ctrl powerdown_wait',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = powerDownWaitKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<ResetConfig>('onResetUpdate', {
                    powerDownWait: value,
                });
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
