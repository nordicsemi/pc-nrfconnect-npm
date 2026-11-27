/*
 * Copyright (c) 2025 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    setupMocksBase as GenericsetupMocksBase,
    setupMocksWithShellParser as GenericSetupMocksWithShellParser,
} from '../../tests/helpers';
import { type ModuleParams } from '../../types';
import Npm1012 from '../pmic1012Device';

export const PMIC_1012_BUCKS = [0];
export const PMIC_1012_LDOS = [0, 1];
export const PMIC_1012_GPIOLEDDRVS = [0, 1, 2];
export const PMIC_1012_LEDS = [0];

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1012(sp, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchCurrentState: ModuleParams['fetchCurrentState'],
        ) => new Npm1012(sp, dialogHandler, fetchCurrentState),
    );
