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
    parseToFloat,
    toRegex,
} from '../../pmicHelpers';
import { type Ldo, LdoModeValues, LdoVOutSelValues } from '../../types';
import {
    onOffControlValues,
    softStartILimKeysForIndex,
    softStartTimeKeysForIndex,
} from './types';

export default (
    shellParser: ShellParser | undefined,
    eventEmitter: NpmEventEmitter,
    index: number,
) => {
    if (!shellParser) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw activedischarge', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        activeDischarge: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw enable', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        enabled: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw ocp', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        overcurrentProtection: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw enablectrl', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const onOffControl = onOffControlValues.find(
                    v => v.toLowerCase() === res,
                );
                if (onOffControl === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        onOffControl,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    // Ldo / Load Switch 1 only, disabled for Load Switch 2
    if (index === 0) {
        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx ldosw mode', true, index, '(\\w+)'),
                msg => {
                    const res = parseColonBasedAnswer(msg)?.toLowerCase();
                    const mode = LdoModeValues.find(
                        v => v.toLowerCase() === res,
                    );
                    if (mode === undefined) {
                        return;
                    }
                    eventEmitter.emitPartialEvent<Ldo>(
                        'onLdoUpdate',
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

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw softstart', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        softStart: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw softstartilim', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const softStartCurrent = softStartILimKeysForIndex(index).find(
                    v => v.toLowerCase() === res,
                );
                if (softStartCurrent === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        softStartCurrent,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx ldosw softstarttime', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const softStartTime = softStartTimeKeysForIndex(index).find(
                    v => v.toLowerCase() === res,
                );
                if (softStartTime === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Ldo>(
                    'onLdoUpdate',
                    {
                        softStartTime,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    // Ldo / Load Switch 1 only
    if (index === 0) {
        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx ldosw voutselctrl', true, index, '(\\w+)'),
                msg => {
                    const res = parseColonBasedAnswer(msg)?.toLowerCase();
                    const vOutSel = LdoVOutSelValues.find(
                        v => v.toLowerCase() === res,
                    );
                    if (vOutSel === undefined) {
                        return;
                    }
                    eventEmitter.emitPartialEvent<Ldo>(
                        'onLdoUpdate',
                        {
                            vOutSel,
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx ldosw vout software', true, index),
                res => {
                    eventEmitter.emitPartialEvent<Ldo>(
                        'onLdoUpdate',
                        {
                            voltage: parseToFloat(res),
                        },
                        index,
                    );
                },
                noop,
            ),
        );

        cleanupCallbacks.push(
            shellParser.registerCommandCallback(
                toRegex('npm12xx ldosw weakpull', true, index, onOffRegex),
                res => {
                    eventEmitter.emitPartialEvent<Ldo>(
                        'onLdoUpdate',
                        {
                            weakPullDown: parseOnOff(res),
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
