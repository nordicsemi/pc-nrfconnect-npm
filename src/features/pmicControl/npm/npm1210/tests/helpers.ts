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
import Npm1210 from '../pmic1210Device';

export const PMIC_1210_BUCKS = [0];
export const PMIC_1210_GPIOS = [0, 1, 2, 3, 4];
export const PMIC_1210_LEDS = [0, 1, 2];

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            shellParser: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1210(shellParser, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            shellParser: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1210(shellParser, dialogHandler, fetchState),
    );
