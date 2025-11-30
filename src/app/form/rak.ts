export const FormRak = {
	name:"Form Rak",
	form:[
			{
				"rack_name":{
					"type":"text",
					"required":true,
					"label":"Nama"
				}
			},
			{
				"rack_code":{
					"type":"text",
					"required":true,
					"label":"Kode"
				}
			},
			{
				"description":{
					"type":"textarea",
					"required":true,
					"label":"Description"
				}
			},

			{
				'max_load':{
					"type":"number",
					"label":"Maximal Load",
					"required":true
				}
			},
			
			{
				"is_active":{
					"type":"select",
					"option":[{"title":"Active","value":"Y"},{"title":"Inactive","value":"N"}],
					"label":"Active ?"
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