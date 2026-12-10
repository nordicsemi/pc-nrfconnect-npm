/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    noop,
    onOffRegex,
    parseColonBasedAnswer,
    parseOnOff,
    parseToNumber,
    toRegex,
} from '../../pmicHelpers';
import { type GPIOLEDDrv, type ModuleParams } from '../../types';
import {
    gpioDriveKeys,
    gpioModeInputKeys,
    gpioModeOutputKeys,
    gpioPolarityKeys,
    gpioPullKeys,
    ledDriveKeys,
    ledModeKeys,
} from './types';

export default (
    eventEmitter: ModuleParams['eventEmitter'],
    shellParser: ModuleParams['shellParser'],
    index: number,
) => {
    if (shellParser === undefined) {
        return [];
    }

    const cleanupCallbacks = [];

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio led duty', true, index),
            res => {
                const value = parseToNumber(res);
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioDutyCycle: value,
                        ledDutyCycle: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio debounce', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioDebounce: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio drive', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = gpioDriveKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioDrive: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio function', true, index, '(\\w+)'),
            res => {
                const mode = parseColonBasedAnswer(res)?.toLowerCase();
                const gpioModeInput = gpioModeInputKeys.find(
                    item => item.toLowerCase() === mode,
                );
                const gpioModeOutput = gpioModeOutputKeys.find(
                    item => item.toLowerCase() === mode,
                );

                let update: Partial<GPIOLEDDrv> = {};
                if (gpioModeInput !== undefined) {
                    update = {
                        gpioMode: gpioModeInput,
                        gpioState: 'Input',
                        state: 'GPIO',
                    };
                } else if (gpioModeOutput !== undefined) {
                    update = {
                        gpioMode: gpioModeOutput,
                        gpioState: 'Output',
                        state: 'GPIO',
                    };
                } else if (mode === 'led') {
                    update = {
                        state: 'LED',
                    };
                }

                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    update,
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio opendrain', true, index, onOffRegex),
            res => {
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioOpenDrain: parseOnOff(res),
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio polarity', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = gpioPolarityKeys.find(
                    v => v.toLowerCase() === res,
                );
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioPolarity: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio pull', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = gpioPullKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        gpioPull: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio led drive', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = ledDriveKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        ledDrive: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    cleanupCallbacks.push(
        shellParser.registerCommandCallback(
            toRegex('npm1012 gpio led mode', true, index, '(\\w+)'),
            msg => {
                const res = parseColonBasedAnswer(msg)?.toLowerCase();
                const value = ledModeKeys.find(v => v.toLowerCase() === res);
                if (value === undefined) {
                    return;
                }
                eventEmitter.emitPartialEvent<GPIOLEDDrv>(
                    'onGpioLedDrvUpdate',
                    {
                        ledMode: value,
                    },
                    index,
                );
            },
            noop,
        ),
    );

    return cleanupCallbacks;
};
