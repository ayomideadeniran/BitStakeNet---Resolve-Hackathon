import { readFileSync } from 'fs';
import { join } from 'path';

export class EmailTemplateService {
  private readonly verificationTemplatePath: string;
  private readonly passwordResetTemplatePath: string;
  private readonly deactivateAccountTemplatePath: string;
  private readonly deleteAccountTemplatePath: string;

  constructor() {
    this.passwordResetTemplatePath =
      this.verificationTemplatePath =
      this.deleteAccountTemplatePath =
        join(process.cwd(), 'src', 'auth', 'templates');
  }

  renderVerificationTemplate(data: { username: string; otp: string }): string {
    try {
      const template = readFileSync(
        join(this.verificationTemplatePath, 'verification.template.html'),
        'utf-8',
      );

      return template
        .replace(/{{username}}/g, data.username)
        .replace(/{{otp}}/g, data.otp);
    } catch (error) {
      throw new Error(error);
    }
  }

  renderPasswordResetTemplate(data: { username: string; otp: string }): string {
    try {
      const template = readFileSync(
        join(this.passwordResetTemplatePath, 'reset.template.html'),
        'utf-8',
      );
      console.log('DEBUG 2');

      return template
        .replace(/{{username}}/g, data.username)
        .replace(/{{otp}}/g, data.otp);
    } catch (error) {
      throw new Error(error);
    }
  }

  renderDeactivateAccountTemplate(data: {
    username: string;
    deactivation_date: string;
    reactivation_link: string;
  }): string {
    try {
      const template = readFileSync(
        join(this.passwordResetTemplatePath, 'deactivate.template.html'),
        'utf-8',
      );

      return template
        .replace(/{{username}}/g, data.username)
        .replace(/{{deactivation_date}}/g, data.deactivation_date)
        .replace(/{{reactivation_link}}/g, data.reactivation_link);
    } catch (error: any) {
      throw new Error(`Failed to render deactivate email: ${error.message}`);
    }
  }

  renderDeleteAccountTemplate(data: {
    username: string;
    deletion_date: string;
  }): string {
    try {
      const template = readFileSync(
        join(this.passwordResetTemplatePath, 'delete.template.html'),
        'utf-8',
      );

      return template
        .replace(/{{username}}/g, data.username)
        .replace(/{{deletion_date}}/g, data.deletion_date);
    } catch (error: any) {
      throw new Error(`Failed to render delete email: ${error.message}`);
    }
  }
}
