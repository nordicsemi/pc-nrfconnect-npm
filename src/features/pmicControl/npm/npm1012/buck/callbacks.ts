/*
 * Copyright (c) 2025 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    noop,
    onOffRegex,
    parseColonBasedAnswer,
    parseLogData,
    parseOnOff,
    parseToFloat,
    toRegex,
} from '../../pmicHelpers';
import { type Buck, type ModuleParams } from '../../types';
import {
    type AlternateVOutControl,
    iLimLvlKeys,
    iLimStartLvlKeys,
    modeControlKeys,
    onOffControlKeys,
    pullDownResKeys,
    vOutCompBiasLPModeKeys,
    vOutCompBiasULPModeKeys,
    vOutRippleControlKeys,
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
        shellParser.onShellLoggingEvent(logEvent => {
            parseLogData(logEvent, loggingEvent => {
                if (loggingEvent.module !== 'module_pmic') {
                    return;
                }

                const buckUpdate: Partial<Buck> = {};

                switch (loggingEvent.message) {
                    case 'Buck disabled':
                        buckUpdate.enabled = false;
                        break;
                    case 'Buck enabled':
                        buckUpdate.enabled = true;
                        break;
                }

                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    buckUpdate,
                    index,
                );
            });
        }),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck vout software', true, 0),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutNormal: parseToFloat(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck pulldown', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const activeDischargeResistance = pullDownResKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (activeDischargeResistance === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        activeDischargeResistance,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck vout software', true, 1),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        alternateVOut: parseToFloat(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck voutsel', true, undefined, '(\\w+)'),
            res => {
                let alternateVOutControl: AlternateVOutControl = 'OFF';

                switch (parseColonBasedAnswer(res)?.toLowerCase()) {
                    case 'vout1':
                        alternateVOutControl = 'OFF';
                        break;
                    case 'vout2':
                        alternateVOutControl = 'SOFTWARE';
                        break;
                    default:
                        return;
                }

                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        alternateVOutControl,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck voutselctrl', true, undefined, '(\\w+)'),
            msg => {
                let update: Partial<Buck> = {};
                switch (parseColonBasedAnswer(msg)?.toLowerCase()) {
                    case 'gpio':
                        update = { alternateVOutControl: 'GPIO' };
                        break;
                    case 'software':
                        update = { mode: 'software' };
                        break;
                    case 'vset':
                        update = { mode: 'vSet' };
                        break;
                    default:
                        return;
                }

                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    update,
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck passthrough', true, undefined, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        automaticPassthrough: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck pwrmode', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const modeControl = modeControlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (modeControl === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        modeControl,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck enable', true, undefined, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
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
            toRegex('npm1012 buck enablectrl', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const onOffControl = onOffControlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (onOffControl === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        onOffControl,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck peakilim', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const peakCurrentLimit = iLimLvlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (peakCurrentLimit === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        peakCurrentLimit,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck autopull', true, undefined, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        quickVOutDischarge: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck scprotect', true, undefined, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        shortCircuitProtection: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck softstartilim', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const softStartPeakCurrentLimit = iLimStartLvlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (softStartPeakCurrentLimit === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        softStartPeakCurrentLimit,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck bias lp', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const vOutComparatorBiasCurrentLPMode =
                    vOutCompBiasLPModeKeys.find(v => v.toLowerCase() === res);
                if (vOutComparatorBiasCurrentLPMode === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutComparatorBiasCurrentLPMode,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck bias ulp', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const vOutComparatorBiasCurrentULPMode =
                    vOutCompBiasULPModeKeys.find(v => v.toLowerCase() === res);
                if (vOutComparatorBiasCurrentULPMode === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutComparatorBiasCurrentULPMode,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 buck ripple', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const vOutRippleControl = vOutRippleControlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (vOutRippleControl === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutRippleControl,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
