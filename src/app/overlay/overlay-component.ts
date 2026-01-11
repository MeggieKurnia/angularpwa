import { Component, OnInit, inject } from '@angular/core';
import { OverlayService } from './overlay-service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-overlay',
  imports:[CommonModule],
  templateUrl: './overlay.html',
  styleUrls: ['./overlay.css']
})
export class OverlayComponent implements OnInit {
  isLoading$!: Observable<boolean>;
  loadingService = inject(OverlayService);

  ngOnInit(): void {
    this.isLoading$ = this.loadingService.loading$;
  }
}