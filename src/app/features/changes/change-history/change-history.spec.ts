import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeHistory } from './change-history';

describe('ChangeHistory', () => {
  let component: ChangeHistory;
  let fixture: ComponentFixture<ChangeHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeHistory],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeHistory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
