/*
 * Copyright (c) 2023 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    setupMocksBase as GenericsetupMocksBase,
    setupMocksWithShellParser as GenericSetupMocksWithShellParser,
} from '../../tests/helpers';
import { type ModuleParams } from '../../types';
import Npm1300 from '../pmic1300Device';

export const PMIC_1300_BUCKS = [0, 1];
export const PMIC_1300_LDOS = [0, 1];
export const PMIC_1300_GPIOS = [0, 1, 2, 3, 4];
export const PMIC_1300_LEDS = [0, 1, 2];

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1300(sp, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchCurrentState: ModuleParams['fetchCurrentState'],
        ) => new Npm1300(sp, dialogHandler, fetchCurrentState),
    );
