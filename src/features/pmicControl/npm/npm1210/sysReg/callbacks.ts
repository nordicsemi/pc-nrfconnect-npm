/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { logger } from '@nordicsemiconductor/pc-nrfconnect-shared';

import {
    noop,
    parseColonBasedAnswer,
    parseLogData,
    toRegex,
} from '../../pmicHelpers';
import { type ModuleParams, type SysReg } from '../../types';
import { type SysRegGet } from './getters';
import {
    vBusDpmKeys,
    vBusILim0And1PinGndSelKeys,
    vBusILim0And1PinMapKeys,
    vBusILimControlKeys,
    vBusILimKeys,
    vBusILimSourceKeys,
    vBusPGPinSelKeys,
} from './types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
    get: SysRegGet,
) => {
    if (shellParser === undefined) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx sysreg vbusdpm', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusDpmKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusDpm: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbusilim software',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusILimKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusILim: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbusilim pingnd',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusILim0And1PinGndSelKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusILim0And1PinGndSel: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbusilim pinmap',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusILim0And1PinMapKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusILim0And1PinMap: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx sysreg vbusilim pull', true, 0, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const sysReg: Partial<SysReg> = {};
                switch (res) {
                    case 'nopull':
                        sysReg.vBusILim0PinPullDownEnable = false;
                        break;
                    case 'pulldown':
                        sysReg.vBusILim0PinPullDownEnable = true;
                        break;
                    default:
                        return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', sysReg);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx sysreg vbusilim pull', true, 1, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const sysReg: Partial<SysReg> = {};
                switch (res) {
                    case 'nopull':
                        sysReg.vBusILim1PinPullDownEnable = false;
                        break;
                    case 'pulldown':
                        sysReg.vBusILim1PinPullDownEnable = true;
                        break;
                    default:
                        return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', sysReg);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbusilim enablectrl',
                true,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusILimControlKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusILimControl: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm12xx sysreg pgpin', true, undefined, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = vBusPGPinSelKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusPGPinSel: value,
                });
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbusilim status get',
                false,
                undefined,
                '(\\w+)',
            ),
            msg => {
                const sysReg: Partial<SysReg> = {
                    vBusILimControl: 'software',
                    vBusILimSoftwareControlDisabled: false,
                };
                const res = parseColonBasedAnswer(msg)?.split('|');
                const vBusILimSource = vBusILimSourceKeys.find(
                    v => v.toLowerCase() === res?.[0]?.toLowerCase(),
                );
                sysReg.vBusILim = vBusILimKeys.find(
                    v => v.toLowerCase() === res?.[1]?.toLowerCase(),
                );
                if (
                    vBusILimSource === undefined ||
                    sysReg.vBusILim === undefined
                ) {
                    return;
                }
                if (vBusILimSource === 'notvalid') {
                    logger.warn('VBUS ILIM selection not valid');
                    return;
                }
                sysReg.vBusILimControl =
                    vBusILimSource === 'pins' ? 'pin' : 'software';
                sysReg.vBusILimSoftwareControlDisabled =
                    vBusILimSource === 'pins';
                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', sysReg);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex(
                'npm12xx sysreg vbus_status get',
                false,
                undefined,
                '(\\w+)',
            ),
            res => {
                const sysReg: Partial<SysReg> = {
                    vBusGood: false,
                    vBusPresent: false,
                };

                const messageParts = parseColonBasedAnswer(res)
                    ?.toLowerCase()
                    .split(',');
                messageParts?.forEach(part => {
                    switch (part) {
                        case 'good':
                            sysReg.vBusGood = true;
                            break;
                        case 'overvoltage':
                            break;
                        case 'present':
                            sysReg.vBusPresent = true;
                            break;
                        case 'undervoltage':
                            break;
                    }
                });

                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', sysReg);
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.onShellLoggingEvent(logEvent => {
            parseLogData(logEvent, loggingEvent => {
                if (loggingEvent.module !== 'module_pmic_irq') {
                    return;
                }

                const sysReg: Partial<SysReg> = {};

                switch (loggingEvent.message.toLowerCase()) {
                    case 'event_vbusokne':
                        sysReg.vBusGood = false;
                        break;
                    case 'event_vbusokpe':
                        sysReg.vBusGood = true;
                        break;
                    case 'event_vbusovne':
                        break;
                    case 'event_vbusovpe':
                        break;
                    case 'event_vbuspresentne':
                        sysReg.vBusPresent = false;
                        break;
                    case 'event_vbuspresentpe':
                        sysReg.vBusPresent = true;
                        break;
                    case 'event_vbusunderne':
                        break;
                    case 'event_vbusunderpe':
                        break;
                }

                if (sysReg.vBusPresent !== undefined) {
                    get.vBusILimStatus(); // request update on change
                }

                eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', sysReg);
            });
        }),
    );

    return cleanupCallbacks;
};
