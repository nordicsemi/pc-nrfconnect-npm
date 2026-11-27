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
import Npm2100 from '../pmic2100Device';

export const PMIC_2100_BOOST = [0];
export const PMIC_2100_LDOS = [0];
export const PMIC_2100_GPIOS = [0, 1];

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm2100(sp, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            sp: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchCurrentState: ModuleParams['fetchCurrentState'],
        ) => new Npm2100(sp, dialogHandler, fetchCurrentState),
    );
