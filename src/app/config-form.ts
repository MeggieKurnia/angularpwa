import { FormOutlet } from './form/outlet';
import { FormCustomer } from './form/customer';
import { FormRak } from './form/rak';
import { FormUser } from './form/user';
import { FormService } from './form/service';
export const ConfigForm:Record<string, any> = {
	outlet: FormOutlet,
	customer: FormCustomer,
	rack: FormRak,
	user: FormUser,
	service: FormService
}