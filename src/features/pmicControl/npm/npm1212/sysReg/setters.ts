/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    type ModuleParams,
    type SysReg,
    type SysRegVBusDpm,
    type SysRegVBusILim,
    type SysRegVBusPGPinSel,
} from '../../types';
import { SysRegGet } from './getters';

export class SysRegSet {
    private get: SysRegGet;

    constructor(
        private eventEmitter: ModuleParams['eventEmitter'],
        private offlineMode: ModuleParams['offlineMode'],
        private sendCommand: ModuleParams['sendCommand'],
    ) {
        this.get = new SysRegGet(sendCommand);
    }

    async all(config: SysReg) {
        const promises = [
            this.vBusDpm(config.vBusDpm),
            this.vBusILim(config.vBusILim),
        ];
        if (config.vBusPGPinSel !== undefined) {
            this.vBusPGPinSel(config.vBusPGPinSel);
        }

        await Promise.allSettled(promises);
    }

    vBusDpm(value: SysRegVBusDpm) {
        return new Promise<void>((resolve, reject) => {
            if (this.offlineMode) {
                this.eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusDpm: value,
                });
                resolve();
            } else {
                this.sendCommand(
                    `npm12xx sysreg vbusdpm set ${value}`,
                    () => resolve(),
                    () => {
                        this.get.vBusDpm();
                        reject();
                    },
                );
            }
        });
    }

    vBusILim(value: SysRegVBusILim) {
        return new Promise<void>((resolve, reject) => {
            if (this.offlineMode) {
                this.eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusILim: value,
                });
                resolve();
            } else {
                this.sendCommand(
                    `npm12xx sysreg vbusilim software set ${value}`,
                    () => resolve(),
                    () => {
                        this.get.vBusILim();
                        reject();
                    },
                );
            }
        });
    }

    vBusPGPinSel(value: SysRegVBusPGPinSel) {
        return new Promise<void>((resolve, reject) => {
            if (this.offlineMode) {
                this.eventEmitter.emitPartialEvent<SysReg>('onSysRegUpdate', {
                    vBusPGPinSel: value,
                });
                resolve();
            } else {
                this.sendCommand(
                    `npm12xx sysreg pgpin set ${value}`,
                    () => resolve(),
                    () => {
                        this.get.vBusPGPinSel();
                        reject();
                    },
                );
            }
        });
    }
}
