import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Home } from './home/home';
import { Profile } from './home/pages/profile/profile';
import { authGuard } from './auth-guard';
import { loginGuard } from './login-guard';
import { List } from './home/pages/list/list';
export const routes: Routes = [
	{ path: 'login', component: Login, canActivate: [loginGuard] },
	{ 
		path: '',
	 	component: Home,
	 	canActivate: [authGuard],
	 	children:[
	 		{path: '', component: Profile },
	 		{path:'welcome', component: Profile},
	 		{path:'dynamic/:slug/list', component: List}
	 		
	 	]
	},
	{ path: '**', redirectTo: '' }
];
