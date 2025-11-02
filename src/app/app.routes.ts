import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Home } from './home/home';
import { Profile } from './home/profile/profile';
import { authGuard } from './auth-guard';
import { loginGuard } from './login-guard';
export const routes: Routes = [
	{ path: 'login', component: Login, canActivate: [loginGuard] },
	{ 
		path: '',
	 	component: Home,
	 	canActivate: [authGuard],
	 	children:[
	 		{path:'welcome', component: Profile},
	 		{path: '', redirectTo: 'welcome', pathMatch: 'full' }
	 	]
	},
	{ path: '**', redirectTo: 'login', pathMatch: 'full' }
];
