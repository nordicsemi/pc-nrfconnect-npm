/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type ModuleParams } from '../../types';

export class SysRegGet {
    constructor(private sendCommand: ModuleParams['sendCommand']) {}

    all() {
        this.vBusDpm();
        this.vBusILim();
        this.vBusPGPinSel();
        this.vBusStatus();
    }

    vBusDpm() {
        this.sendCommand('npm12xx sysreg vbusdpm get');
    }

    vBusILim() {
        this.sendCommand('npm12xx sysreg vbusilim software get');
    }

    vBusPGPinSel() {
        this.sendCommand('npm12xx sysreg pgpin get');
    }

    vBusStatus() {
        this.sendCommand('npm12xx sysreg vbus_status get');
    }
}
