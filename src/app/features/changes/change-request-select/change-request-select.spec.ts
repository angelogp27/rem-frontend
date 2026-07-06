import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeRequestSelect } from './change-request-select';

describe('ChangeRequestSelect', () => {
  let component: ChangeRequestSelect;
  let fixture: ComponentFixture<ChangeRequestSelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeRequestSelect],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeRequestSelect);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
