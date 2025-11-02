import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule , isPlatformBrowser} from '@angular/common';
import { Servicelogin } from './servicelogin';
import { Router } from '@angular/router';


declare var $: any;
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  fb = inject(FormBuilder);
  service = inject(Servicelogin)
  loginForm: FormGroup;
  router = inject(Router);

  constructor(){
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]]
    })
  }

  async onSubmit(){
    if(this.loginForm.invalid){
      return;
    }
    const {email,password} = this.loginForm.value;
    var req = await this.service.onLogin(email,password);
    if((req as any)['status'] == true){
      console.log("OK");
      this.router.navigate(['welcome']);
    }else{
      console.log("ERROR LOGIN");
    }
  }


}
