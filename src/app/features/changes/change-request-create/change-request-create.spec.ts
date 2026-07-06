import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeRequestCreate } from './change-request-create';

describe('ChangeRequestCreate', () => {
  let component: ChangeRequestCreate;
  let fixture: ComponentFixture<ChangeRequestCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeRequestCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeRequestCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
