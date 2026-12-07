/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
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
    iLimFicrLvlKeys,
    iLimLvlKeys,
    iLimStartFicrLvlKeys,
    iLimStartLvlKeys,
    modeControlKeys,
    onOffControlKeys,
    pullDownResKeys,
    vOutCompBiasLPModeFicrKeys,
    vOutCompBiasLPModeKeys,
    vOutCompBiasULPModeFicrKeys,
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
            toRegex('npm12xx buck voutselctrl', true, undefined, '(\\w+)'),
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
            toRegex('npm12xx buck pulldown', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = pullDownResKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        activeDischargeResistance: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx buck vout software', true, 1),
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
            toRegex('npm12xx buck voutsel', true, undefined, '(\\w+)'),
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
            toRegex('npm12xx buck passthrough', true, undefined, onOffRegex),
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
            toRegex('npm12xx buck enable', true, undefined, onOffRegex),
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
            toRegex('npm12xx buck pwrmode', true, undefined, '(\\w+)'),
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
            toRegex('npm12xx buck enablectrl', true, undefined, '(\\w+)'),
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
            toRegex('npm12xx buck peakilim', true, undefined, '(\\w+)'),
            msg => {
                const iLimRes = parseColonBasedAnswer(msg)
                    ?.split(',')[0]
                    ?.toLowerCase();
                const iLimFicrRes = parseColonBasedAnswer(msg)
                    ?.split(',')[1]
                    ?.toLowerCase();
                const peakCurrentLimit = iLimLvlKeys.find(
                    v => v.toLowerCase() === iLimRes,
                );
                const peakCurrentLimitFicr = iLimFicrLvlKeys.find(
                    v => v.toLowerCase() === iLimFicrRes,
                );
                if (peakCurrentLimit === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        peakCurrentLimit,
                        ...(peakCurrentLimitFicr !== undefined
                            ? { peakCurrentLimitFicr }
                            : {}),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx buck autopull', true, undefined, onOffRegex),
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
            toRegex('npm12xx buck scprotect', true, undefined, onOffRegex),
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
            toRegex('npm12xx buck softstartilim', true, undefined, '(\\w+)'),
            msg => {
                const iLimRes = parseColonBasedAnswer(msg)
                    ?.split(',')[0]
                    ?.toLowerCase();
                const iLimFicrRes = parseColonBasedAnswer(msg)
                    ?.split(',')[1]
                    ?.toLowerCase();
                const softStartPeakCurrentLimit = iLimStartLvlKeys.find(
                    v => v.toLowerCase() === iLimRes,
                );
                const softStartPeakCurrentLimitFicr = iLimStartFicrLvlKeys.find(
                    v => v.toLowerCase() === iLimFicrRes,
                );
                if (softStartPeakCurrentLimit === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        softStartPeakCurrentLimit,
                        ...(softStartPeakCurrentLimitFicr !== undefined
                            ? { softStartPeakCurrentLimitFicr }
                            : {}),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx buck bias lp', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)
                    ?.split(',')[0]
                    ?.toLowerCase();
                const ficrRes = parseColonBasedAnswer(msg)
                    ?.split(',')[1]
                    ?.toLowerCase();
                const vOutComparatorBiasCurrentLPMode =
                    vOutCompBiasLPModeKeys.find(v => v.toLowerCase() === res);
                const vOutComparatorBiasCurrentLPModeFicr =
                    vOutCompBiasLPModeFicrKeys.find(
                        v => v.toLowerCase() === ficrRes,
                    );
                if (vOutComparatorBiasCurrentLPMode === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutComparatorBiasCurrentLPMode,
                        ...(vOutComparatorBiasCurrentLPModeFicr !== undefined
                            ? { vOutComparatorBiasCurrentLPModeFicr }
                            : {}),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx buck bias ulp', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)
                    ?.split(',')[0]
                    ?.toLowerCase();
                const ficrRes = parseColonBasedAnswer(msg)
                    ?.split(',')[1]
                    ?.toLowerCase();
                const vOutComparatorBiasCurrentULPMode =
                    vOutCompBiasULPModeKeys.find(v => v.toLowerCase() === res);
                const vOutComparatorBiasCurrentULPModeFicr =
                    vOutCompBiasULPModeFicrKeys.find(
                        v => v.toLowerCase() === ficrRes,
                    );
                if (vOutComparatorBiasCurrentULPMode === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<Buck>(
                    'onBuckUpdate',
                    {
                        vOutComparatorBiasCurrentULPMode,
                        ...(vOutComparatorBiasCurrentULPModeFicr !== undefined
                            ? { vOutComparatorBiasCurrentULPModeFicr }
                            : {}),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx buck vout software', true, 0),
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
            toRegex('npm12xx buck ripple', true, undefined, '(\\w+)'),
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
