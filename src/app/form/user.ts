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
				'active_flag':{
					"type":"select",
					"label":"Is Active ?",
					"option":[
						{title:"Active", value:"Y"},
						{title:"Inactive", value:"N"},
					]
				}
			},
			{
				'role_id':{
					"type":"select",
					"label":"Role",
					"option":[]
				}
			},
			{
				"outlet_id":{
					"type":"select",
					"label":"Outlet",
					"option":[]
				}
			},

	]
};