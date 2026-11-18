/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { noop, parseToFloat, toRegex } from '../../pmicHelpers';
import { type ModuleParams, type OnBoardLoad } from '../../types';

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
            toRegex('cc_sink level', true),
            res => {
                eventEmitter.emitPartialEvent<OnBoardLoad>(
                    'onOnBoardLoadUpdate',
                    {
                        iLoad: parseToFloat(res),
                    },
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
