import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { render,screen,waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConnectionsView } from './connections-view';
const {GET,POST,PUT,PATCH}=vi.hoisted(()=>({GET:vi.fn(),POST:vi.fn(),PUT:vi.fn(),PATCH:vi.fn()}));
vi.mock('@/lib/api/client',()=>({api:{GET,POST,PUT,PATCH}}));
const connection={id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',name:'Property API',baseUrl:'https://api.example.test',auth:'bearer',headerName:'Authorization',testPath:'/',allowPrivateNetwork:false,enabled:true,hasSecret:true,createdAt:new Date().toISOString()};
const ok=(data:unknown)=>({data,response:new Response(null,{status:200})});
function show(canEdit=true){const q=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});return render(<QueryClientProvider client={q}><ConnectionsView canEdit={canEdit}/></QueryClientProvider>);}
beforeEach(()=>{vi.clearAllMocks();GET.mockImplementation(async(path:string)=>ok(path==='/v1/connections'?[connection]:{connection,operations:[]}));POST.mockImplementation(async(path:string)=>ok(path.endsWith('/test')?{ok:true,status:200,latencyMs:12}:connection));PUT.mockResolvedValue(ok(connection));});
it('creates an API connection and opens its details without displaying the credential',async()=>{
 const u=userEvent.setup();show();await u.click(screen.getByRole('button',{name:'New connection'}));
 await u.type(screen.getByLabelText('Connection name',{exact:false}),'Property API');await u.type(screen.getByLabelText('API base URL',{exact:false}),'https://api.example.test');await u.selectOptions(screen.getByLabelText('Authentication'),'bearer');await u.type(screen.getByLabelText('Access token',{exact:false}),'test-only-token');
 await u.click(screen.getByRole('button',{name:'Create connection'}));await screen.findByRole('button',{name:'Test connection'});
 expect(POST).toHaveBeenCalledWith('/v1/connections',{body:expect.objectContaining({name:'Property API',auth:'bearer',secret:'test-only-token'})});expect(screen.queryByDisplayValue('test-only-token')).toBeNull();
 await u.click(screen.getByRole('button',{name:'Test connection'}));expect(await screen.findByRole('status')).toHaveTextContent('Connected successfully');
});
it('edits settings without reading or resending a saved credential',async()=>{
 const u=userEvent.setup();show();await u.click(await screen.findByRole('button',{name:'Open connection'}));await u.click(await screen.findByRole('button',{name:'Edit connection'}));const name=screen.getByLabelText('Connection name',{exact:false});await u.clear(name);await u.type(name,'Renamed API');expect(screen.getByLabelText('Access token',{exact:false})).toHaveValue('');await u.click(screen.getByRole('button',{name:'Save connection'}));await waitFor(()=>expect(PUT).toHaveBeenCalledWith('/v1/connections/{id}',expect.objectContaining({body:expect.objectContaining({name:'Renamed API'})})));expect(PUT.mock.calls[0]![1].body).not.toHaveProperty('secret');
});
it('hides connection creation for read-only managers',async()=>{show(false);await screen.findByRole('button',{name:'Open connection'});expect(screen.queryByRole('button',{name:'New connection'})).toBeNull();});
