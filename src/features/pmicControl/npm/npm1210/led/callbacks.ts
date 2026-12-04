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
    parseToNumber,
    toRegex,
} from '../../pmicHelpers';
import { type LED, type ModuleParams } from '../../types';
import { configCardIndex, driveKeys, modeKeys, pwmFreqKeys } from './types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
    index: number,
) => {
    if (shellParser === undefined) {
        return [];
    }

    const cleanupCallbacks = [];

    if (index === configCardIndex) {
        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex(
                    'npm12xx led blink continuous',
                    true,
                    undefined,
                    onOffRegex,
                ),
                msg => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            blinkContinuous: parseOnOff(msg),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex(
                    'npm12xx led blink double',
                    true,
                    undefined,
                    onOffRegex,
                ),
                msg => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            blinkDouble: parseOnOff(msg),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led blink timeoff', true),
                msg => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            blinkTimeOff: parseToNumber(msg),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led blink timeon', true),
                res => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            blinkTimeOn: parseToNumber(res),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led pwmfreq', true),
                msg => {
                    const res = parseColonBasedAnswer(msg)?.toLowerCase();
                    const pwmFrequency = pwmFreqKeys.find(
                        v => v.toLowerCase() === res,
                    );
                    if (pwmFrequency === undefined) {
                        return;
                    }
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            pwmFrequency,
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led phaseshift', true, undefined, onOffRegex),
                res => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            rgbPhaseShifting: parseOnOff(res),
                        },
                        index,
                    );
                },
                noop,
            ),
        );
    } else {
        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led drive', true, index, '(\\w+)'),
                msg => {
                    const res = parseColonBasedAnswer(msg)?.toLowerCase();
                    const drive = driveKeys.find(v => v.toLowerCase() === res);
                    if (drive === undefined) {
                        return;
                    }
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            drive,
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led duty', true, index),
                msg => {
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            dutyCycle: parseToNumber(msg),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx led mode', true, index, '(\\w+)'),
                msg => {
                    const res = parseColonBasedAnswer(msg)?.toLowerCase();
                    const mode = modeKeys.find(v => v.toLowerCase() === res);
                    if (mode === undefined) {
                        return;
                    }
                    eventEmitter.emitPartialEvent<LED>(
                        'onLEDUpdate',
                        {
                            mode,
                        },
                        index,
                    );
                },
                noop,
            ),
        );
    }

    return cleanupCallbacks;
};
