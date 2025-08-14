DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);

// Enable CORS for LWC calls
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Add controller support
builder.Services.AddControllers();

var app = builder.Build();

app.UseCors("AllowAll");
app.MapControllers(); // Map controller routes

app.Run();
