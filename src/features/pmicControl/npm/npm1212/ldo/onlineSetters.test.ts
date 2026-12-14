/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { helpers } from '../../tests/helpers';
import { PMIC_1212_LDOS, setupMocksWithShellParser } from '../tests/helpers';
import { onOffControlValues } from './types';

describe('PMIC 1212 - Setters Online tests', () => {
    const { mockOnLdoUpdate, mockEnqueueRequest, pmic } =
        setupMocksWithShellParser();

    describe('Setters and effects state - success', () => {
        beforeEach(() => {
            jest.clearAllMocks();

            mockEnqueueRequest.mockImplementation(
                helpers.registerCommandCallbackSuccess,
            );
        });

        test.each(PMIC_1212_LDOS)('Set ldoVoltage index: %p', async index => {
            await pmic.ldoModule[index].set.voltage?.(1.5);

            if (index === 1) {
                // Disabled for Load Switch 2
                expect(mockEnqueueRequest).toBeCalledTimes(0);
                expect(mockOnLdoUpdate).toBeCalledTimes(0);
                return;
            }

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).nthCalledWith(
                1,
                `npm12xx ldosw vout software set ${index} 1.5`,
                expect.anything(),
                undefined,
                true,
            );
        });

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )('Set ldoEnabled %p', async ({ index, enabled }) => {
            await pmic.ldoModule[index].set.enabled(enabled);

            // Updates should only be emitted when we get response
            expect(mockOnLdoUpdate).toBeCalledTimes(0);

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).nthCalledWith(
                1,
                `npm12xx ldosw enable set ${index} ${enabled ? 'on' : 'off'}`,
                expect.anything(),
                undefined,
                true,
            );
        });

        test.each(PMIC_1212_LDOS)('Set ldoMode index: %p', async index => {
            await pmic.ldoModule[index].set.mode?.('Load_switch');

            expect(mockOnLdoUpdate).toBeCalledTimes(0);

            if (index === 1) {
                // Disabled for Load Switch 2
                expect(mockEnqueueRequest).toBeCalledTimes(0);
                return;
            }

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).nthCalledWith(
                1,
                `npm12xx ldosw mode set ${index} Load_switch`,
                expect.anything(),
                undefined,
                true,
            );
        });

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )('Set ldoSoftStart %p', async ({ index, enabled }) => {
            await pmic.ldoModule[index].set.softStart?.(enabled);

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).toBeCalledWith(
                `npm12xx ldosw softstart set ${index} ${enabled ? 'on' : 'off'}`,
                expect.anything(),
                undefined,
                true,
            );

            expect(mockOnLdoUpdate).toBeCalledTimes(0);
        });

        test.each(PMIC_1212_LDOS)(
            'Set ldoSoftStartCurrentLimit index: %p',
            async index => {
                await pmic.ldoModule[index].set.softStartCurrent?.('10mA');
                expect(mockEnqueueRequest).toBeCalledTimes(1);
                expect(mockEnqueueRequest).nthCalledWith(
                    1,
                    `npm12xx ldosw softstartilim set ${index} 10mA`,
                    expect.anything(),
                    undefined,
                    true,
                );
                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(PMIC_1212_LDOS)(
            'Set ldoSoftStartTime index: %p',
            async index => {
                await pmic.ldoModule[index].set.softStartTime?.('4.5ms');

                expect(mockEnqueueRequest).toBeCalledTimes(1);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw softstarttime set ${index} 4.5ms`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )('Set ldoOvercurrentProtection %p', async ({ index, enabled }) => {
            await pmic.ldoModule[index].set.overcurrentProtection?.(enabled);

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).toBeCalledWith(
                `npm12xx ldosw ocp set ${index} ${enabled ? 'on' : 'off'}`,
                expect.anything(),
                undefined,
                true,
            );

            expect(mockOnLdoUpdate).toBeCalledTimes(0);
        });

        test.each(
            PMIC_1212_LDOS.map(index =>
                onOffControlValues.map(onOffControl => ({
                    index,
                    onOffControl,
                })),
            ).flat(),
        )('Set ldoOnOffControl %p', async ({ index, onOffControl }) => {
            await pmic.ldoModule[index].set.onOffControl?.(onOffControl);

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).toBeCalledWith(
                `npm12xx ldosw enablectrl set ${index} ${onOffControl}`,
                expect.anything(),
                undefined,
                true,
            );

            expect(mockOnLdoUpdate).toBeCalledTimes(0);
        });

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )('Set ldoEnabled %p', async ({ index, enabled }) => {
            await pmic.ldoModule[index].set.activeDischarge?.(enabled);

            expect(mockEnqueueRequest).toBeCalledTimes(1);
            expect(mockEnqueueRequest).toBeCalledWith(
                `npm12xx ldosw activedischarge set ${index} ${
                    enabled ? 'on' : 'off'
                }`,
                expect.anything(),
                undefined,
                true,
            );

            expect(mockOnLdoUpdate).toBeCalledTimes(0);
        });
    });

    describe('Setters and effects state - error', () => {
        beforeEach(() => {
            jest.clearAllMocks();

            mockEnqueueRequest.mockImplementation(
                helpers.registerCommandCallbackError,
            );
        });

        test.each(PMIC_1212_LDOS)(
            'Set ldoVoltage onError case 1 - Fail immediately - index: %p',
            async index => {
                const res = pmic.ldoModule[index].set.voltage?.(1.5);

                if (index === 1) {
                    // Disabled for Load Switch 2
                    await res;
                    expect(mockEnqueueRequest).toBeCalledTimes(0);
                    expect(mockOnLdoUpdate).toBeCalledTimes(0);
                    return;
                }

                await expect(res).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).nthCalledWith(
                    1,
                    `npm12xx ldosw vout software set ${index} 1.5`,
                    expect.anything(),
                    undefined,
                    true,
                );
                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw vout software get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );
            },
        );

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )(
            'Set ldoEnabled - Fail immediately - index: %p',
            async ({ index, enabled }) => {
                await expect(
                    pmic.ldoModule[index].set.enabled(enabled),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).nthCalledWith(
                    1,
                    `npm12xx ldosw enable set ${index} ${enabled ? 'on' : 'off'}`,
                    expect.anything(),
                    undefined,
                    true,
                );
                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw enable get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(PMIC_1212_LDOS)(
            'Set ldoMode - Fail immediately - index: %p',
            async index => {
                const res = pmic.ldoModule[index].set.mode?.('Load_switch');

                // Disabled for Load Switch 2
                if (index === 1) {
                    await res;
                    expect(mockEnqueueRequest).toBeCalledTimes(0);
                    return;
                }

                await expect(res).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw mode set ${index} Load_switch`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw mode get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(enabled => ({
                    index,
                    enabled,
                })),
            ).flat(),
        )(
            'Set ldoSoftStart - Fail immediately - index: %p',
            async ({ index, enabled }) => {
                await expect(
                    pmic.ldoModule[index].set.softStart?.(enabled),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw softstart set ${index} ${enabled ? 'on' : 'off'}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw softstart get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(PMIC_1212_LDOS)(
            'Set ldoSoftStartCurrentLimit - Fail immediately - index: %p',
            async index => {
                await expect(
                    pmic.ldoModule[index].set.softStartCurrent?.('10mA'),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw softstartilim set ${index} 10mA`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw softstartilim get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(PMIC_1212_LDOS)(
            'Set ldoSoftStartTime - Fail immediately - index: %p',
            async index => {
                await expect(
                    pmic.ldoModule[index].set.softStartTime?.('4.5ms'),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw softstarttime set ${index} 4.5ms`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw softstarttime get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(activeDischarge => ({
                    index,
                    activeDischarge,
                })),
            ).flat(),
        )(
            'Set ldoActiveDischarge - Fail immediately - index: %p',
            async ({ index, activeDischarge }) => {
                await expect(
                    pmic.ldoModule[index].set.activeDischarge?.(
                        activeDischarge,
                    ),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw activedischarge set ${index} ${
                        activeDischarge ? 'on' : 'off'
                    }`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw activedischarge get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(
            PMIC_1212_LDOS.map(index =>
                [true, false].map(ocp => ({
                    index,
                    ocp,
                })),
            ).flat(),
        )(
            'Set ldoOvercurrentProtection - Fail immediately - index: %p',
            async ({ index, ocp }) => {
                await expect(
                    pmic.ldoModule[index].set.overcurrentProtection?.(ocp),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).toBeCalledWith(
                    `npm12xx ldosw ocp set ${index} ${ocp ? 'on' : 'off'}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw ocp get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );

        test.each(PMIC_1212_LDOS)(
            'Set ldoOnOffControl - Fail immediately - index: %p',
            async index => {
                await expect(
                    pmic.ldoModule[index].set.onOffControl?.('Software'),
                ).rejects.toBeUndefined();

                expect(mockEnqueueRequest).toBeCalledTimes(2);
                expect(mockEnqueueRequest).nthCalledWith(
                    1,
                    `npm12xx ldosw enablectrl set ${index} Software`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockEnqueueRequest).nthCalledWith(
                    2,
                    `npm12xx ldosw enablectrl get ${index}`,
                    expect.anything(),
                    undefined,
                    true,
                );

                expect(mockOnLdoUpdate).toBeCalledTimes(0);
            },
        );
    });
});

export {};
