/*
 * Copyright (c) 2015 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type Range } from '@nordicsemiconductor/pc-nrfconnect-shared';

import {
    type Buck,
    type BuckExport,
    BuckModeControlValues,
    type BuckModule,
    type BuckOnOffControl,
    BuckRetentionControlValues,
    GPIOValues,
    type ModuleParams,
} from '../../types';
import { numGPIOs } from '../gpio/types';
import buckCallbacks from './callbacks';
import { BuckGet } from './getters';
import { BuckSet } from './setters';

/* eslint-disable class-methods-use-this */
/* eslint-disable no-underscore-dangle */

const buckDefaults = (index: number): Buck => ({
    vOutNormal: buckVoltageRange().min,
    vOutRetention: 1,
    mode: 'vSet',
    enabled: true,
    enabledWhenProfiling: index === 0 ? false : undefined,
    modeControl: 'Auto',
    onOffControl: 'Off',
    onOffSoftwareControlEnabled: true,
    retentionControl: 'Off',
    activeDischarge: false,
    cardLabel: `BUCK ${index + 1}`,
    vSetSubscriptLabel: `SET${index + 1}`,
    vOutSubscriptLabel: `OUT${index + 1}`,
});

export const toBuckExport = (buck: Buck): BuckExport => ({
    vOutNormal: buck.vOutNormal,
    vOutRetention: buck.vOutRetention,
    mode: buck.mode,
    modeControl: buck.modeControl,
    onOffControl: buck.onOffControl,
    retentionControl: buck.retentionControl,
    enabled: buck.enabled,
    activeDischarge: buck.activeDischarge,
});

const buckVoltageRange = () =>
    ({
        min: 1,
        max: 3.3,
        decimals: 1,
    }) as Range;

const buckRetVOutRange = () =>
    ({
        min: 1,
        max: 3,
        decimals: 1,
    }) as Range;

export default class Module implements BuckModule {
    readonly index: number;
    private _get: BuckGet;
    private _set: BuckSet;
    private _callbacks: (() => void)[];
    private fetchCurrentState: ModuleParams['fetchCurrentState'];

    constructor({
        index,
        sendCommand,
        eventEmitter,
        fetchCurrentState,
        offlineMode,
        shellParser,
        dialogHandler,
    }: ModuleParams) {
        this.index = index;
        this._get = new BuckGet(sendCommand, index);
        this._set = new BuckSet(
            eventEmitter,
            sendCommand,
            dialogHandler,
            offlineMode,
            index,
        );
        this._callbacks = buckCallbacks(shellParser, eventEmitter, index);
        this.fetchCurrentState = fetchCurrentState;
    }
    get get() {
        return this._get;
    }

    get set() {
        return this._set;
    }

    get callbacks() {
        return this._callbacks;
    }

    get ranges(): {
        voltage: Range;
        retVOut: Range;
    } {
        return {
            voltage: buckVoltageRange(),
            retVOut: buckRetVOutRange(),
        };
    }

    get values() {
        const currentState = this.fetchCurrentState().bucks[this.index];

        const gpioNames = GPIOValues.slice(0, numGPIOs);

        const onOffControlForBuckMode = (): BuckOnOffControl =>
            currentState.mode === 'software'
                ? 'Software'
                : (`VSET${this.index + 1}` as BuckOnOffControl);

        return {
            modeControl: [...BuckModeControlValues, ...gpioNames].map(item => ({
                label: item,
                value: item,
            })),
            onOffControl: [onOffControlForBuckMode(), ...gpioNames].map(
                item => ({
                    label: item,
                    value: item,
                }),
            ),
            retentionControl: [...BuckRetentionControlValues, ...gpioNames].map(
                item => ({
                    label: item,
                    value: item,
                }),
            ),
        };
    }

    get defaults(): Buck {
        return buckDefaults(this.index);
    }
}
