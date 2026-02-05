import { Injectable, Logger } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';
import { NotificationPreference } from '../users/user.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly smsApiToken: string;
  private readonly smsApiUrl = 'https://api.smsapi.pl/sms.do';

  constructor() {
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    }
    this.smsApiToken = process.env.SMSAPI_TOKEN || '';
  }

  async sendBookingConfirmation(
    email: string,
    phone: string,
    preference: NotificationPreference,
    bookingDate: string,
    bookingTime: string,
    services: string[],
  ): Promise<void> {
    const subject = 'Potwierdzenie rezerwacji - Warsztat Samochodowy';
    const serviceList = services.join(', ');
    const text = `Dziękujemy za rezerwację w naszym warsztacie!\n\nSzczegóły rezerwacji:\n- Data: ${bookingDate}\n- Godzina: ${bookingTime}\n- Usługi: ${serviceList}\n\nW razie pytań prosimy o kontakt.`;
    const smsText = `Warsztat: Potwierdzamy rezerwację na ${bookingDate} godz. ${bookingTime}. Usługi: ${serviceList}`;

    await this.sendNotification(email, phone, preference, subject, text, smsText);
  }

  async sendBookingStatusChange(
    email: string,
    phone: string,
    preference: NotificationPreference,
    bookingDate: string,
    bookingTime: string,
    status: string,
    statusLabel: string,
  ): Promise<void> {
    const subject = 'Zmiana statusu rezerwacji - Warsztat Samochodowy';
    const text = `Status Twojej rezerwacji na dzień ${bookingDate} o godzinie ${bookingTime} został zmieniony na: ${statusLabel}.`;
    const smsText = `Warsztat: Status rezerwacji ${bookingDate} ${bookingTime} zmieniony na: ${statusLabel}`;

    await this.sendNotification(email, phone, preference, subject, text, smsText);
  }

  async sendBookingReminder(
    email: string,
    phone: string,
    preference: NotificationPreference,
    bookingDate: string,
    bookingTime: string,
  ): Promise<void> {
    const subject = 'Przypomnienie o wizycie - Warsztat Samochodowy';
    const text = `Przypominamy o jutrzejszej wizycie w naszym warsztacie.\n\nData: ${bookingDate}\nGodzina: ${bookingTime}\n\nW przypadku konieczności odwołania wizyty, prosimy o kontakt.`;
    const smsText = `Warsztat: Przypominamy o wizycie jutro ${bookingDate} o ${bookingTime}`;

    await this.sendNotification(email, phone, preference, subject, text, smsText);
  }

  async sendBookingCancellation(
    email: string,
    phone: string,
    preference: NotificationPreference,
    bookingDate: string,
    bookingTime: string,
    reason?: string,
  ): Promise<void> {
    const subject = 'Anulowanie rezerwacji - Warsztat Samochodowy';
    const reasonText = reason ? `\n\nPowód: ${reason}` : '';
    const text = `Twoja rezerwacja na dzień ${bookingDate} o godzinie ${bookingTime} została anulowana.${reasonText}\n\nZapraszamy do ponownej rezerwacji.`;
    const smsText = `Warsztat: Rezerwacja ${bookingDate} ${bookingTime} została anulowana.`;

    await this.sendNotification(email, phone, preference, subject, text, smsText);
  }

  private async sendNotification(
    email: string,
    phone: string,
    preference: NotificationPreference,
    subject: string,
    emailText: string,
    smsText: string,
  ): Promise<void> {
    const shouldSendEmail = preference === NotificationPreference.EMAIL || preference === NotificationPreference.BOTH;
    const shouldSendSms = preference === NotificationPreference.SMS || preference === NotificationPreference.BOTH;

    if (shouldSendEmail) {
      await this.sendEmail(email, subject, emailText);
    }

    if (shouldSendSms) {
      await this.sendSms(phone, smsText);
    }
  }

  private async sendEmail(to: string, subject: string, text: string): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      this.logger.warn('SENDGRID_API_KEY not configured, skipping email');
      return;
    }

    try {
      await sgMail.send({
        to,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@warsztat.pl',
        subject,
        text,
      });
      this.logger.log(`Email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
    }
  }

  private async sendSms(phone: string, message: string): Promise<void> {
    if (!this.smsApiToken) {
      this.logger.warn('SMSAPI_TOKEN not configured, skipping SMS');
      return;
    }

    // Formatuj numer telefonu do formatu międzynarodowego
    let formattedPhone = phone.replace(/\s/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '48' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('+') && !formattedPhone.startsWith('48')) {
      formattedPhone = '48' + formattedPhone;
    }
    formattedPhone = formattedPhone.replace('+', '');

    try {
      const params = new URLSearchParams({
        access_token: this.smsApiToken,
        to: formattedPhone,
        message,
        format: 'json',
      });

      const response = await fetch(`${this.smsApiUrl}?${params.toString()}`);
      const result = await response.json();

      if (result.error) {
        this.logger.error(`SMS API error: ${result.message}`);
      } else {
        this.logger.log(`SMS sent to ${formattedPhone}`);
      }
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${phone}`, error);
    }
  }
}
