import { Html5Qrcode } from 'html5-qrcode';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router'

@Component({
  selector: 'app-scanqr',
  templateUrl: './scanqr.html',
  styleUrl: './scanqr.css',
})
export class Scanqr implements OnInit {

  route = inject(Router);
  html5Qr!: Html5Qrcode;
  cameras: any[] = [];
  currentCameraId: string | null = null;

  constructor() {}

  async ngOnInit() {
    this.html5Qr = new Html5Qrcode("reader");

    // ambil list kamera
    this.cameras = await Html5Qrcode.getCameras();

    // default → kamera belakang
    const backCam = this.cameras.find(c =>
      c.label.toLowerCase().includes('back') ||
      c.label.toLowerCase().includes('rear')
    );

    this.currentCameraId = backCam?.id ?? this.cameras[0].id;
  }

  async startCamera() {
    document.getElementById("reader")!.style.display = "block";

    await this.html5Qr.start(
      { deviceId: { exact: this.currentCameraId! } },
      {
        fps: 10,
        qrbox: 450
      },
      (decodedText: any) => {
        const s = decodedText.split("order-detail/");
        this.route.navigate([`order-detail/${s[1]}`]);
      },
      (err: any) => {
        console.warn("ERR:", err);
      }
    );
  }

  async stopCamera() {
    await this.html5Qr.stop();
    document.getElementById("reader")!.style.display = "none";
  }

  async switchCamera() {
    if (!this.cameras.length) return;

    const index = this.cameras.findIndex(c => c.id === this.currentCameraId);
    const next = (index + 1) % this.cameras.length;

    this.currentCameraId = this.cameras[next].id;

    await this.stopCamera();
    await this.startCamera();
  }
}