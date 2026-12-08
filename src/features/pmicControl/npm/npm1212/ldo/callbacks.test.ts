/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { LdoVOutSelValues } from '../../types';
import { PMIC_1212_LDOS, setupMocksWithShellParser } from '../tests/helpers';
import { onOffControlValues, type SoftStartILimLdsw } from './types';

describe('PMIC 1212 - Command callbacks', () => {
    const { eventHandlers, mockOnLdoUpdate } = setupMocksWithShellParser();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            [true, false].flatMap(enabled => [
                {
                    index,
                    append: `get ${index}`,
                    enabled,
                },
                {
                    index,
                    append: `set ${index} ${enabled ? 'on' : 'off'} `,
                    enabled,
                },
            ]),
        ),
    )('npm12xx ldosw %p', ({ index, append, enabled }) => {
        const command = `npm12xx ldosw enable ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${enabled ? 'on' : 'off'}`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { enabled },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index => [
            {
                index,
                append: `get ${index}`,
            },
            {
                index,
                append: `set ${index} 1.5`,
            },
        ]),
    )('npm12xx ldosw vout software %p', ({ index, append }) => {
        const command = `npm12xx ldosw vout software ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: 1.5V`, command);

        // Load Switch 2
        if (index === 1) {
            expect(mockOnLdoUpdate).toBeCalledTimes(0);
            return;
        }

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { voltage: 1.5 },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            ['LDO', 'Load_switch'].flatMap(mode => [
                {
                    index,
                    append: `get ${index}`,
                    mode,
                },
                {
                    index,
                    append: `set ${index} ${mode} `,
                    mode,
                },
            ]),
        ),
    )('npm12xx ldosw mode %p', ({ index, append, mode }) => {
        const command = `npm12xx ldosw mode ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value:  ${mode}.`, command);

        // Load Switch 2
        if (index === 1) {
            expect(mockOnLdoUpdate).toBeCalledTimes(0);
            return;
        }

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { mode },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            [true, false].flatMap(enabled => [
                {
                    index,
                    append: `get ${index}`,
                    enabled,
                },
                {
                    index,
                    append: `set ${index} ${enabled ? 'on' : 'off'} `,
                    enabled,
                },
            ]),
        ),
    )('npm12xx ldosw softstart %p', ({ index, append, enabled }) => {
        const command = `npm12xx ldosw softstart ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${enabled ? 'on' : 'off'}`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { softStart: enabled },
            index,
        });
    });

    const softStartILimTestValues: {
        index: number;
        value: SoftStartILimLdsw;
    }[] = [
        { index: 0, value: '30mA/40mA' },
        { index: 1, value: '15mA' },
    ];

    test.each(
        softStartILimTestValues.flatMap(({ index, value }) => [
            {
                append: `get ${index}`,
                index,
                value,
            },
            {
                append: `set ${index} ${value}`,
                index,
                value,
            },
        ]),
    )('npm12xx ldosw softstartilim %p', ({ append, index, value }) => {
        const command = `npm12xx ldosw softstartilim ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${value}`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { softStartCurrent: value },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index => [
            {
                index,
                append: `get ${index}`,
            },
            {
                index,
                append: `set ${index} 4.5ms`,
            },
        ]),
    )('npm12xx ldosw softstarttime %p', ({ index, append }) => {
        const command = `npm12xx ldosw softstarttime ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: 4.5ms`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { softStartTime: '4.5ms' },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            [true, false].flatMap(activeDischarge => [
                {
                    index,
                    append: `get ${index}`,
                    activeDischarge,
                },
                {
                    index,
                    append: `set ${index} ${activeDischarge ? 'on' : 'off'} `,
                    activeDischarge,
                },
            ]),
        ),
    )(
        'npm12xx ldosw activedischarge %p',
        ({ index, append, activeDischarge }) => {
            const command = `npm12xx ldosw activedischarge ${append}`;
            const callback =
                eventHandlers.mockRegisterCommandCallbackHandler(command);

            callback?.onSuccess(
                `Value: ${activeDischarge ? 'on' : 'off'}`,
                command,
            );

            expect(mockOnLdoUpdate).toBeCalledTimes(1);
            expect(mockOnLdoUpdate).toBeCalledWith({
                data: { activeDischarge },
                index,
            });
        },
    );

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            [true, false].flatMap(ocp => [
                {
                    index,
                    append: `get ${index}`,
                    ocp,
                },
                {
                    index,
                    append: `set ${index} ${ocp ? 'on' : 'off'} `,
                    ocp,
                },
            ]),
        ),
    )('npm12xx ldosw ocp %p', ({ index, append, ocp }) => {
        const command = `npm12xx ldosw ocp ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${ocp ? 'on' : 'off'}`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { overcurrentProtection: ocp },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            onOffControlValues.flatMap(value => [
                {
                    index,
                    append: `get ${index}`,
                    value,
                },
                {
                    index,
                    append: `set ${index} ${value}`,
                    value,
                },
            ]),
        ),
    )('npm12xx ldosw enablectrl %p', ({ index, append, value }) => {
        const command = `npm12xx ldosw enablectrl ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${value}`, command);

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: {
                onOffControl: value,
            },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            LdoVOutSelValues.flatMap(value => [
                {
                    index,
                    append: `get ${index}`,
                    value,
                },
                {
                    index,
                    append: `set ${index} ${value}`,
                    value,
                },
            ]),
        ),
    )('npm12xx ldosw voutselctrl %p', ({ index, append, value }) => {
        const command = `npm12xx ldosw voutselctrl ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${value}`, command);

        // Load Switch 2
        if (index === 1) {
            expect(mockOnLdoUpdate).toBeCalledTimes(0);
            return;
        }

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: {
                vOutSel: value,
            },
            index,
        });
    });

    test.each(
        PMIC_1212_LDOS.flatMap(index =>
            [true, false].flatMap(weakPullDown => [
                {
                    index,
                    append: `get ${index}`,
                    weakPullDown,
                },
                {
                    index,
                    append: `set ${index} ${weakPullDown ? 'on' : 'off'} `,
                    weakPullDown,
                },
            ]),
        ),
    )('npm12xx ldosw weakpull %p', ({ index, append, weakPullDown }) => {
        const command = `npm12xx ldosw weakpull ${append}`;
        const callback =
            eventHandlers.mockRegisterCommandCallbackHandler(command);

        callback?.onSuccess(`Value: ${weakPullDown ? 'on' : 'off'}`, command);

        // Load Switch 2
        if (index === 1) {
            expect(mockOnLdoUpdate).toBeCalledTimes(0);
            return;
        }

        expect(mockOnLdoUpdate).toBeCalledTimes(1);
        expect(mockOnLdoUpdate).toBeCalledWith({
            data: { weakPullDown },
            index,
        });
    });
});

export {};
