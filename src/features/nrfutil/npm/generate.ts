/*
 * Copyright (c) 2023 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import {
    getModule,
    type Progress,
} from '@nordicsemiconductor/pc-nrfconnect-shared/nrfutil';

import { type NpmModel } from '../../pmicControl/npm/types';

export default async (
    inputFile: string,
    resultsFolder: string,
    vUpperCutOff: number,
    vLowerCutOff: number,
    deviceType: NpmModel,
    onProgress?: (progress: Progress) => void,
    controller?: AbortController,
) => {
    const box = await getModule('npm');
    const args: string[] = [
        '--input-file',
        inputFile,
        '--output-directory',
        resultsFolder,
        '--v-cutoff-high',
        vUpperCutOff.toString(),
        '--v-cutoff-low',
        vLowerCutOff.toString(),
        '--fit-mode',
        deviceType === 'npm1012' ||
        deviceType === 'npm1210' ||
        deviceType === 'npm1212'
            ? 'battery-fit-v1'
            : 'legacy',
    ];

    await box.spawnNrfutilSubcommand(
        'generate',
        args,
        onProgress,
        undefined,
        undefined,
        controller,
    );
};
