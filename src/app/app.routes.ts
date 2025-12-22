import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Home } from './home/home';
import { Profile } from './home/pages/profile/profile';
import { authGuard } from './auth-guard';
import { onlyAdminGuard } from './auth/only-admin-guard';
import { authMenuGuard } from './auth/auth-menu-guard';
import { loginGuard } from './login-guard';
import { List } from './home/pages/list/list';
import { Form } from './home/pages/form/form';
import { Order } from './home/pages/order/order';
import { OrderDetail } from './home/pages/order-detail/order-detail';
import { Menu } from './home/menu/menu';
import { Role } from './home/pages/role/role';
import { Scanqr } from './home/pages/scanqr/scanqr';
import { Verify } from './verify/verify';
export const routes: Routes = [
	{ path: 'login', component: Login, canActivate: [loginGuard] },
	{ 
		path: '',
	 	component: Home,
	 	canActivate: [authGuard],
	 	canActivateChild:[authGuard],
	 	children:[
	 		{path: '', component: Profile },
	 		{path:'welcome', component: Profile},
	 		{path:'menu',component:Menu, canActivate: [onlyAdminGuard]},
	 		{path:'order',component:Order},
	 		{path:'order/:id',component:Order},
	 		{path:'order-detail/:id',component:OrderDetail},
	 		{path:'dynamic/:slug/list/:status', component: List},
	 		{path:'dynamic/:slug/list', component: List},
	 		{path:'dynamic/:slug/form/:type',component: Form},
	 		{path:'dynamic/:slug/form/:type/:id',component: Form},
	 		{path:'role/create', component:Role},
	 		{path:'role/create/:id', component:Role},
	 		{path:'scanqr', component: Scanqr}
	 	]
	},
	{
		path:'verify_pickup', component: Verify
	},
	{ path: '**', redirectTo: '' }
];
