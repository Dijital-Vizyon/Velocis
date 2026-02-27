#!/usr/bin/env node
import { Command } from 'commander';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execSync } from 'node:child_process';

const program = new Command();

program
  .name('velocis-cli')
  .description('The official Velocis CLI for the 2026 web')
  .version('1.0.0');

program
  .command('dev')
  .description('Start the Velocis development server')
  .action(() => {
    console.log('🚀 Starting Velocis dev server (proxying to Vite)...');
    try {
      execSync('npx vite', { stdio: 'inherit' });
    } catch (e) {
      console.error('❌ Failed to start dev server.');
    }
  });

program
  .command('create <project-name>')
  .description('Create a new Velocis project')
  .action(async (projectNameInput: string) => {
    // Sanitize project name to prevent path traversal
    const projectName = path.basename(projectNameInput);
    if (projectName !== projectNameInput) {
      console.error('❌ Project name contains invalid characters or paths. Using sanitized name:', projectName);
    }

    console.log(`🚀 Creating new Velocis project: ${projectName}...`);
    
    const projectPath = path.resolve(process.cwd(), projectName);
    await fs.mkdir(projectPath, { recursive: true });
    
    // Scaffolding basic project structure
    const folders = ['src/routes', 'public', 'islands'];
    for (const folder of folders) {
      await fs.mkdir(path.join(projectPath, folder), { recursive: true });
    }

    const packageJson = {
      name: projectName,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        "dev": "velocis dev",
        "build": "velocis build"
      },
      dependencies: {
        "velocis": "workspace:*",
        "react": "^18.2.0",
        "react-dom": "^18.2.0"
      },
      devDependencies: {
        "vite": "^5.0.0",
        "@vitejs/plugin-react": "^4.2.1"
      }
    };

    await fs.writeFile(
      path.join(projectPath, 'package.json'),
      JSON.stringify(packageJson, null, 2)
    );

    console.log(`✅ Project ${projectName} created successfully!`);
    console.log(`
Next steps:`);
    console.log(`  cd ${projectName}`);
    console.log(`  pnpm install`);
    console.log(`  pnpm dev`);
  });

program.parse();
