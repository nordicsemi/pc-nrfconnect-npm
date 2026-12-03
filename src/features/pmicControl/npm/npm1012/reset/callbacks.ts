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
import { type ResetConfig } from '../../types';
import {
    longPressResetDebounceKeys,
    longPressResetPinSelKeys,
    powerDownWaitKeys,
} from './types';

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
                'npm1012 reset_ctrl long_press_reset debounce',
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
                'npm1012 reset_ctrl long_press_reset enable',
                true,
                undefined,
                onOffRegex,
            ),
            res => {
                const result = parseOnOff(res);
                eventEmitter.emitPartialEvent<ResetConfig>('onResetUpdate', {
                    longPressResetEnable: result,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm1012 reset_ctrl long_press_reset pinsel',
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
                    longPressResetDebounceSelDisabled: value === 'OFF',
                    longPressResetPinSel: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm1012 reset_ctrl powerdown_wait',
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
