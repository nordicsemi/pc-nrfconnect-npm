/*
 * Copyright (c) 2015 Nordic Semiconductor ASA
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
import { type GPIO, type ModuleParams } from '../../types';
import {
    driveKeys,
    isInputMode,
    modeKeysForIndex,
    polarityDisabled,
    polarityKeys,
    pullKeys,
} from './types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
    index: number,
) => {
    if (!shellParser) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx gpio debounce', true, index, onOffRegex),
            msg => {
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
                    {
                        debounce: parseOnOff(msg),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx gpio drive', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const drive = driveKeys.find(v => v.toLowerCase() === res);
                if (drive === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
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
            toRegex('npm12xx gpio function', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const mode = modeKeysForIndex(index).find(
                    v => v.toLowerCase() === res,
                );
                if (mode === undefined) {
                    return;
                }
                const isInput = isInputMode(mode);
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
                    {
                        debounceEnabled: isInput,
                        driveEnabled: !isInput,
                        mode,
                        polarityEnabled: !polarityDisabled(mode),
                        pullEnabled: isInput,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx gpio opendrain', true, index, onOffRegex),
            msg => {
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
                    {
                        openDrain: parseOnOff(msg),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx gpio polarity', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const polarity = polarityKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (polarity === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
                    {
                        polarity,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx gpio pull', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const pull = pullKeys.find(v => v.toLowerCase() === res);
                if (pull === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIO>(
                    'onGPIOUpdate',
                    {
                        pull,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
