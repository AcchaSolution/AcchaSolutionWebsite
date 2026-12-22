
import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-kitchen-batroon-cleaning',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './kitchen-batroon-cleaning.component.html',
  styleUrl: './kitchen-batroon-cleaning.component.css'
})
export class KitchenBatroonCleaningComponent
  implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('heroVideo')
  heroVideo?: ElementRef<HTMLVideoElement>;

  isBookingOpen = false;
  bookingSubmitted = false;

  private videoObserver?: IntersectionObserver;

  // WhatsApp Business Number
  // Replace with your actual AcchaSolution WhatsApp number.
  // Format: country code + 10 digit number, without + sign.
  private readonly WHATSAPP_NUMBER = '919304751016';

  bookingData = {
    serviceName: 'Kitchen & Bathroom Deep Cleaning',
    price: '₹999',
    customerName: '',
    phone: '',
    area: 'Hoodi, Bengaluru',
    preferredSlot: 'Tomorrow Morning (9 AM - 1 PM)'
  };

  constructor(
    private titleService: Title,
    private metaService: Meta
  ) {}

  ngOnInit(): void {

    this.titleService.setTitle(
      'Kitchen & Bathroom Deep Cleaning Services in Bengaluru | Starting ₹499 – AcchaSolution'
    );

    this.metaService.updateTag({
      name: 'description',
      content:
        'Book kitchen, chimney and bathroom deep cleaning in Hoodi, Whitefield and Bengaluru. Bathroom ₹499, Kitchen ₹999, Full 2BHK ₹2,499.'
    });

  }

  openBooking(
    serviceName: string,
    price: string = 'Starting ₹499'
  ): void {

    this.bookingData.serviceName = serviceName;
    this.bookingData.price = price;

    this.bookingSubmitted = false;
    this.isBookingOpen = true;

  }

  closeBooking(): void {

    this.isBookingOpen = false;
    this.bookingSubmitted = false;

  }

  getWhatsAppMessage(): string {

    const text =
      'New Cleaning Booking - AcchaSolution\n' +
      'Service: ' + this.bookingData.serviceName +
      ' (' + this.bookingData.price + ')\n' +
      'Name: ' + this.bookingData.customerName.trim() + '\n' +
      'Phone: ' + this.bookingData.phone.trim() + '\n' +
      'Area: ' + this.bookingData.area + '\n' +
      'Slot: ' + this.bookingData.preferredSlot;

    return encodeURIComponent(text);

  }

  confirmBooking(): void {

    const customerName = this.bookingData.customerName.trim();
    const phone = this.bookingData.phone.trim();

    // Name validation
    if (!customerName) {
      alert('Please enter your full name.');
      return;
    }

    // Indian mobile number validation
    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Prevent placeholder number from being used
    if (!/^91[6-9]\d{9}$/.test(this.WHATSAPP_NUMBER)) {
      alert('WhatsApp booking number is not configured. Please contact us directly.');
      return;
    }

    this.bookingSubmitted = true;

const url = `https://wa.me/${this.WHATSAPP_NUMBER}?text=${this.getWhatsAppMessage()}`;
window.open(url, '_blank', 'noopener,noreferrer');
  }

  ngAfterViewInit(): void {

    if (this.heroVideo?.nativeElement) {
      this.heroVideo.nativeElement.playbackRate = 0.7;
    }

    const videos =
      document.querySelectorAll<HTMLVideoElement>('.auto-play-video');

    this.videoObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach(entry => {

          const video = entry.target as HTMLVideoElement;

          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Browser may block automatic playback.
            });
          } else {
            video.pause();
          }

        });

      },
      { threshold: 0.5 }
    );

    videos.forEach(video => {
      this.videoObserver?.observe(video);
    });

  }

  ngOnDestroy(): void {

    this.videoObserver?.disconnect();

  }

}
