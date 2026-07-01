import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UseCaseEditor } from './use-case-editor';

describe('UseCaseEditor', () => {
  let component: UseCaseEditor;
  let fixture: ComponentFixture<UseCaseEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UseCaseEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(UseCaseEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
