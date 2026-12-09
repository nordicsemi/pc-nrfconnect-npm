/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

export class FuelGaugeGet {
    constructor(
        private sendCommand: (
            command: string,
            onSuccess?: (response: string, command: string) => void,
            onError?: (response: string, command: string) => void,
        ) => void,
    ) {}

    all() {
        this.enabled();
        this.storedBatteryModel();
        this.activeBatteryModel();

        this.batteryHealthEnabled();
        this.ratedMinBatteryCapacity();
        this.batteryReplacementDetection();
        this.quickConvergenceMode();
    }

    activeBatteryModel() {
        this.sendCommand('fuel_gauge model get');
    }

    batteryHealthEnabled() {
        this.sendCommand('fuel_gauge health enable get');
    }

    batteryReplacementDetection() {
        this.sendCommand('fuel_gauge health replacement_detection get');
    }

    enabled() {
        this.sendCommand('fuel_gauge get');
    }

    quickConvergenceMode() {
        this.sendCommand('fuel_gauge health quick_convergence get');
    }

    ratedMinBatteryCapacity() {
        this.sendCommand('fuel_gauge health rated_min_capacity get');
    }

    storedBatteryModel() {
        this.sendCommand('fuel_gauge model list');
    }
}
