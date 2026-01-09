#!/usr/bin/env node

import { spawn, execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface Config {
  dependencies: Record<string, string>;
  filesToReplace: Record<string, string>;
}

import config from './config.js';

// Run create-bolt-cep interactively and capture output
console.log(`Creating Bolt CEP project`);
let stdout = '';
let stderr = '';

const isWindows = process.platform === 'win32';
const command = isWindows ? 'cmd' : 'sh';
const args = isWindows ? ['/c', 'npx', 'create-bolt-cep'] : ['-c', 'npx create-bolt-cep'];

const child = spawn(command, args, { stdio: ['inherit', 'pipe', 'pipe'] });

child.stdout.on('data', (data) => {
  const str = data.toString();
  process.stdout.write(str); // Display in real-time
  stdout += str;
});

child.stderr.on('data', (data) => {
  const str = data.toString();
  process.stderr.write(str); // Display in real-time
  stderr += str;
});

child.on('close', (code) => {
  if (code !== 0) {
    console.error('Failed to create Bolt CEP project');
    process.exit(code);
  }

  // Analyze the output to find the project name
  // Look for "Bolt CEP generated: <name>"
  const match = stdout.match(/Bolt CEP generated: (\S+)/);
  if (!match) {
    console.error('Could not find project name in output. Check the logs.');
    process.exit(1);
  }

  const projectName = match[1].replace(/\x1B\[[0-9;]*m/g, '').replace(/\.$/, '');
  console.log(`Project name detected: ${projectName}`);

  // Change to the created project directory
  process.chdir(projectName);

  // Replace files according to config
  for (const [target, source] of Object.entries(config.filesToReplace)) {
    const sourcePath = path.join(path.dirname(__dirname), source);
    console.log(`Replacing ${target} with ${source}`);
    // Create directories if they don't exist
    const targetDir = path.dirname(target);
    if (targetDir !== '.') {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    fs.copyFileSync(sourcePath, target);
  }

  // Edit package.json to add dependencies and scripts
  const packageJsonPath = 'package.json';
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

  packageJson.devDependencies = packageJson.devDependencies || {};
  Object.assign(packageJson.devDependencies, config.dependencies);

  packageJson.scripts = packageJson.scripts || {};
  Object.assign(packageJson.scripts, config.scripts);

  console.log('Adding devDependencies:', Object.keys(config.dependencies).join(', '));
  console.log('Adding scripts:', Object.keys(config.scripts).join(', '));
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

  console.log('Project created and modified successfully!');
});