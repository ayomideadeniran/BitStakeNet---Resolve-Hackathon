// jwt.config.ts
import { registerAs } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';
import * as fs from 'fs';
import * as path from 'path';

export default registerAs('jwt', (): JwtModuleOptions => {
  const secretsPath = path.join(process.cwd(), 'secrets');

  const privateKey = fs.readFileSync(
    path.join(secretsPath, 'jwt-private.key'),
    'utf8',
  );

  const publicKey = fs.readFileSync(
    path.join(secretsPath, 'jwt-public.key'),
    'utf8',
  );

  return {
    privateKey,
    publicKey,
    signOptions: {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      algorithm: 'RS256',
    },
  };
});
