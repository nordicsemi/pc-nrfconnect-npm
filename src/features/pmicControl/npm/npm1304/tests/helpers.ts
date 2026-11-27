/*
 * Copyright (c) 2025 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    PMIC_1300_BUCKS,
    PMIC_1300_GPIOS,
    PMIC_1300_LDOS,
    PMIC_1300_LEDS,
} from '../../npm1300/tests/helpers';
import {
    setupMocksBase as GenericsetupMocksBase,
    setupMocksWithShellParser as GenericSetupMocksWithShellParser,
} from '../../tests/helpers';
import { type ModuleParams } from '../../types';
import Npm1304 from '../pmic1304Device';

export const PMIC_1304_BUCKS = PMIC_1300_BUCKS;
export const PMIC_1304_LDOS = PMIC_1300_LDOS;
export const PMIC_1304_GPIOS = PMIC_1300_GPIOS;
export const PMIC_1304_LEDS = PMIC_1300_LEDS;

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1304(sp, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchCurrentState: ModuleParams['fetchCurrentState'],
        ) => new Npm1304(sp, dialogHandler, fetchCurrentState),
    );
