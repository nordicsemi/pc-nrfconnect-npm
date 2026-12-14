/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

export class LdoGet {
    constructor(
        private sendCommand: (
            command: string,
            onSuccess?: (response: string, command: string) => void,
            onError?: (response: string, command: string) => void,
        ) => void,
        private index: number,
    ) {}

    all() {
        this.activeDischarge();
        this.enabled();
        this.mode();
        this.overcurrentProtection();
        this.onOffControl();
        this.softStart();
        this.softStartCurrent();
        this.softStartTime();
        this.vOutSel();
        this.voltage();
        this.weakPullDown();
    }

    activeDischarge() {
        this.sendCommand(`npm12xx ldosw activedischarge get ${this.index}`);
    }

    enabled() {
        this.sendCommand(`npm12xx ldosw enable get ${this.index}`);
    }

    mode() {
        if (this.index === 1) {
            return; // Disabled for Load Switch 2
        }
        this.sendCommand(`npm12xx ldosw mode get ${this.index}`);
    }

    overcurrentProtection() {
        this.sendCommand(`npm12xx ldosw ocp get ${this.index}`);
    }

    onOffControl() {
        this.sendCommand(`npm12xx ldosw enablectrl get ${this.index}`);
    }

    softStart() {
        this.sendCommand(`npm12xx ldosw softstart get ${this.index}`);
    }

    softStartCurrent() {
        this.sendCommand(`npm12xx ldosw softstartilim get ${this.index}`);
    }

    softStartTime() {
        this.sendCommand(`npm12xx ldosw softstarttime get ${this.index}`);
    }

    vOutSel() {
        if (this.index === 1) {
            return; // Disabled for Load Switch 2
        }
        this.sendCommand(`npm12xx ldosw voutselctrl get ${this.index}`);
    }

    voltage() {
        if (this.index === 1) {
            return; // Disabled for Load Switch 2
        }
        this.sendCommand(`npm12xx ldosw vout software get ${this.index}`);
    }

    weakPullDown() {
        if (this.index === 1) {
            return; // Disabled for Load Switch 2
        }
        this.sendCommand(`npm12xx ldosw weakpull get ${this.index}`);
    }
}
