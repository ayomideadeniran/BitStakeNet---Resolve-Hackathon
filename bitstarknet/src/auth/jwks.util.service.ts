import * as fs from 'fs';
import * as crypto from 'crypto';
import * as path from 'path';
import { Injectable } from '@nestjs/common';

export interface JwksKey {
  kty: string;
  use: string;
  kid: string;
  alg: string;
  n: string;
  e: string;
}

export interface JwksResponse {
  keys: JwksKey[];
}

@Injectable()
export class JwksUtilService {
  generateJwks(publicKeyPath?: string): JwksResponse {
    try {
      const keyPath =
        publicKeyPath || path.join(process.cwd(), 'secrets', 'jwt-public.key');
      const publicKeyPem = fs.readFileSync(keyPath, 'utf8');
      const kid = crypto
        .createHash('sha256')
        .update(publicKeyPem)
        .digest('base64url');
      const keyObj = crypto.createPublicKey(publicKeyPem);
      const jwk = keyObj.export({ format: 'jwk' }) as any;
      const jwksKey: JwksKey = {
        kty: jwk.kty,
        use: 'sig',
        kid: kid,
        alg: 'RS256',
        n: jwk.n,
        e: jwk.e,
      };

      return {
        keys: [jwksKey],
      };
    } catch (error) {
      throw new Error(`Failed to generate JWKS: ${error.message}`);
    }
  }

  getPublicKeyComponents(publicKeyPath?: string): { n: string; e: string } {
    const keyPath =
      publicKeyPath || path.join(process.cwd(), 'secrets', 'jwt-public.key');
    const publicKeyPem = fs.readFileSync(keyPath, 'utf8');
    const keyObj = crypto.createPublicKey(publicKeyPem);
    const jwk = keyObj.export({ format: 'jwk' }) as any;

    return {
      n: jwk.n,
      e: jwk.e,
    };
  }
}
