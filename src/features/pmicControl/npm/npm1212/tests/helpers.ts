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
import Npm1212 from '../pmic1212Device';

export const PMIC_1212_BUCKS = [0];
export const PMIC_1212_GPIOS = [0, 1, 2, 3, 4];
export const PMIC_1212_LEDS = [0, 1, 2];
export const PMIC_1212_LDOS = [0, 1];

export const setupMocksBase = () =>
    GenericsetupMocksBase(
        (
            shellParser: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1212(shellParser, dialogHandler, fetchState),
    );

export const setupMocksWithShellParser = () =>
    GenericSetupMocksWithShellParser(
        (
            shellParser: ModuleParams['shellParser'],
            dialogHandler: ModuleParams['dialogHandler'],
            fetchState: ModuleParams['fetchCurrentState'],
        ) => new Npm1212(shellParser, dialogHandler, fetchState),
    );
