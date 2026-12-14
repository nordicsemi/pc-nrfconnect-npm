/*
 * Copyright (c) 2015 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { type ShellParser } from '@nordicsemiconductor/pc-nrfconnect-shared';

import { type PmicControlState } from '../pmicControlSlice';
import type BaseNpmDevice from './basePmicDevice';
import Npm1012 from './npm1012/pmic1012Device';
import Npm1210 from './npm1210/pmic1210Device';
import Npm1212 from './npm1212/pmic1212Device';
import Npm1300 from './npm1300/pmic1300Device';
import Npm1304 from './npm1304/pmic1304Device';
import Npm2100 from './npm2100/pmic2100Device';
import { parseHwVersion } from './pmicHelpers';
import { type PmicDialog } from './types';

export const getNpmDevice = (
    shellParser: ShellParser,
    dialogHandler: ((pmicDialog: PmicDialog) => void) | null,
    fetchCurrentState: () => PmicControlState,
): Promise<BaseNpmDevice> =>
    new Promise<BaseNpmDevice>((resolve, reject) => {
        // eslint-disable-next-line @typescript-eslint/no-shadow
        const hwVersionPromise = new Promise<string>((resolve, reject) => {
            shellParser.enqueueRequest('hw_version', {
                onSuccess: resolve,
                onError: reject,
            });
        });

        // eslint-disable-next-line @typescript-eslint/no-shadow
        const pmicVersionPromise = new Promise<number>((resolve, reject) => {
            shellParser.enqueueRequest('pmic_revision', {
                onSuccess: result => {
                    result = result.replace('pmic_revision=', '');
                    resolve(Number.parseFloat(result));
                },
                onError: reject,
            });
        });

        Promise.all([hwVersionPromise, pmicVersionPromise])
            .then(([hwResponse, pmicResponse]) => {
                const parsedHwVersion = parseHwVersion(hwResponse);
                const hwVersion = parsedHwVersion.hw_version;
                if (hwVersion?.startsWith('npm1012ek')) {
                    resolve(
                        new Npm1012(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                        ),
                    );
                } else if (hwVersion?.startsWith('npm1210ek')) {
                    resolve(
                        new Npm1210(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                        ),
                    );
                } else if (hwVersion?.startsWith('npm1212ek')) {
                    resolve(
                        new Npm1212(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                        ),
                    );
                } else if (hwVersion?.startsWith('npm1300ek')) {
                    resolve(
                        new Npm1300(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                            {},
                            hwVersion,
                            pmicResponse,
                        ),
                    );
                } else if (hwVersion?.startsWith('npm1304ek')) {
                    resolve(
                        new Npm1304(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                            hwVersion,
                            pmicResponse,
                        ),
                    );
                } else if (hwVersion?.startsWith('npm2100ek')) {
                    resolve(
                        new Npm2100(
                            shellParser,
                            dialogHandler,
                            fetchCurrentState,
                        ),
                    );
                } else {
                    reject(new Error('Unknown hardware'));
                }
            })
            .catch(reject);
    });
