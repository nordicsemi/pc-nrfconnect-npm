/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type ModuleParams, type SysReg, type SysRegModule } from '../../types';
import SysRegCallbacks from './callbacks';
import { SysRegGet } from './getters';
import { SysRegSet } from './setters';
import { vBusDpmKV, vBusILimKV, vBusPGPinSelKV } from './types';

/* eslint-disable class-methods-use-this */
/* eslint-disable no-underscore-dangle */

export default class Module implements SysRegModule {
    private _callbacks: (() => void)[];
    private _get: SysRegGet;
    private _set: SysRegSet;

    constructor({
        eventEmitter,
        offlineMode,
        sendCommand,
        shellParser,
    }: ModuleParams) {
        const get = new SysRegGet(sendCommand);
        this._callbacks = SysRegCallbacks(eventEmitter, shellParser, get);
        this._get = get;
        this._set = new SysRegSet(eventEmitter, offlineMode, sendCommand);
    }

    get callbacks() {
        return this._callbacks;
    }

    get defaults(): SysReg {
        return {
            vBusDpm: '4.4V',
            vBusGood: false,
            vBusILim: '100mA',
            vBusPGPinSel: 'vbusgood',
            vBusPresent: false,
        };
    }

    get get() {
        return this._get;
    }

    get set() {
        return this._set;
    }

    get values(): SysRegModule['values'] {
        return {
            vBusDpm: vBusDpmKV.map(([key, val]) => ({
                label: val,
                value: key,
            })),
            vBusILim: vBusILimKV.map(([key, val]) => ({
                label: val,
                value: key,
            })),
            vBusPGPinSel: vBusPGPinSelKV.map(([key, val]) => ({
                label: val,
                value: key,
            })),
        };
    }
}
