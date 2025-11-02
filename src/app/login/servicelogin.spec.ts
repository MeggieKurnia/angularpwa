import { TestBed } from '@angular/core/testing';

import { Servicelogin } from './servicelogin';

describe('Servicelogin', () => {
  let service: Servicelogin;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Servicelogin);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
