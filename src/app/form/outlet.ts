export const FormOutlet = {
	name:"Form Outlet",
	form:[
			{
				"outlet_code":{
					"type":"text",
					"required":true,
					"label":"Outlet Code"
				}
			},
			{
				"outlet_name":{
					"type":"text",
					"required":true,
					"label":"Outlet Name"
				}
			},
			{
				"address":{
					"type":"textarea",
					"required":true,
					"label":"Outlet Address"
				}
			},
			{
				"email":{
					"type":"text",
					"validate":['email'],
					"label":"Email"
				}
			},
			{
				"contact_number":{
					"type":"text",
					"required":true,
					"validate":['number'],
					"label":"Contact Number"
				}
			},
			
			{
				"active_flag":{
					"type":"select",
					"option":[{"title":"Active","value":"Y"},{"title":"Inactive","value":"N"}],
					"label":"Active ?"
				}
			}
	]
};