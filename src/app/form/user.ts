export const FormUser = {
	name:"Form User",
	form:[
			{
				"username":{
					"type":"text",
					"required":true,
					"label":"Username"
				}
			},
			{
				"password":{
					"type":"password",
					"required":true,
					"label":"Password"
				}
			},
			{
				"outlet_id":{
					"type":"select",
					"label":"Outlet",
					"option":[]
				}
			}
	]
};