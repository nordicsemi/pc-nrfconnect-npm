/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    noop,
    parseColonBasedAnswer,
    parseToFloat,
    toRegex,
} from '../../pmicHelpers';
import { type ModuleParams, type POF } from '../../types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
) => {
    if (!shellParser) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx reset_ctrl pof status get',
                false,
                undefined,
                '(\\w+)',
            ),
            res => {
                const pofUpdate: Partial<POF> = {};
                switch (parseColonBasedAnswer(res)?.toLowerCase()) {
                    case 'no_warning':
                        pofUpdate.warnActive = false;
                        break;
                    case 'warning':
                        pofUpdate.warnActive = true;
                        break;
                    default:
                        return;
                }
                eventEmitter.emitPartialEvent<POF>('onPOFUpdate', pofUpdate);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx reset_ctrl pof reset_threshold', true),
            res => {
                eventEmitter.emitPartialEvent<POF>('onPOFUpdate', {
                    resetThreshold: parseToFloat(res),
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx reset_ctrl pof warn_threshold', true),
            res => {
                eventEmitter.emitPartialEvent<POF>('onPOFUpdate', {
                    warnThreshold: parseToFloat(res),
                });
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
